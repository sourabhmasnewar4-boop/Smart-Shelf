const express = require('express');
const router = express.Router();
const multer = require('multer');
const Shelf = require('../models/Shelf');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const Alert = require('../models/Alert');

const upload = multer({ dest: 'uploads/' });

// Helper to calculate expiry days to highlight expired products
const checkExpiryDates = async (io) => {
  const products = await Product.find({});
  const now = new Date();
  for (let prod of products) {
    if (prod.expiry_date < now) {
      const alertExists = await Alert.findOne({ type: 'expiry', product_id: prod.product_id });
      if (!alertExists) {
        const newAlert = new Alert({
          type: 'expiry',
          product_id: prod.product_id,
          shelf_id: prod.shelf_id,
          message: `Expiry Alert: ${prod.product_name} Expired on Shelf ${prod.shelf_id}`,
        });
        await newAlert.save();
        io.emit('new_alert', newAlert);
      }
    }
  }
};

// 1. Stock-In Simulation
router.post('/stock-in', async (req, res) => {
  try {
    const { shelf_id, product_name, quantity, expiry_date } = req.body;
    let shelf = await Shelf.findOne({ shelf_id });
    
    // Create shelf if it doesn't exist
    if (!shelf) {
      shelf = new Shelf({
        shelf_id,
        product_type: product_name,
        capacity: 100 // dummy max capacity
      });
    }

    if (shelf.current_quantity + quantity > shelf.capacity) {
      return res.status(400).json({ message: `Exceeds max capacity of ${shelf.capacity}` });
    }

    const newProduct = new Product({
      product_id: 'PRD-' + Date.now(),
      product_name,
      shelf_id,
      quantity,
      expiry_date: new Date(expiry_date)
    });

    await newProduct.save();
    shelf.current_quantity += quantity;
    await shelf.save();

    req.io.emit('shelf_updated', shelf);
    res.json({ message: 'Stock added successfully', shelf, newProduct });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Billing Simulation (Stock-Out)
router.post('/billing', async (req, res) => {
  try {
    const { product_id, quantity_sold } = req.body;
    const product = await Product.findOne({ product_id });
    
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.quantity < quantity_sold) return res.status(400).json({ message: 'Insufficient quantity' });

    product.quantity -= quantity_sold;
    await product.save();

    const sale = new Sale({
      sale_id: 'SAL-' + Date.now(),
      product_id,
      quantity_sold
    });
    await sale.save();

    // Update shelf count
    const shelf = await Shelf.findOne({ shelf_id: product.shelf_id });
    shelf.current_quantity -= quantity_sold;
    await shelf.save();

    // Check low stock threshold alert (assume < 5 is low)
    if (product.quantity < 5) {
      const alert = new Alert({
        type: 'restock',
        product_id: product.product_id,
        shelf_id: shelf.shelf_id,
        message: `Restock Required: Product ${product.product_name} on Shelf ${shelf.shelf_id}. Remaining: ${product.quantity}`
      });
      await alert.save();
      req.io.emit('new_alert', alert);
    }

    req.io.emit('shelf_updated', shelf);
    res.json({ message: 'Billing successful', remaining_quantity: product.quantity });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get Shelves (Data Availability / Digital Twin Data)
router.get('/shelves', async (req, res) => {
  try {
    const shelves = await Shelf.find();
    // Also attach products for each shelf
    const shelvesWithProducts = await Promise.all(shelves.map(async s => {
      const products = await Product.find({ shelf_id: s.shelf_id });
      return { ...s.toObject(), products };
    }));
    res.json(shelvesWithProducts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Get Alerts & Expiry checks
router.get('/alerts', async (req, res) => {
  try {
    await checkExpiryDates(req.io); // check on fetch
    const alerts = await Alert.find().sort({ timestamp: -1 }).limit(20);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Shelf Scanning Image Upload (Computer Vision Simulation)
router.post('/scan-shelf', upload.single('image'), async (req, res) => {
  try {
    const { shelf_id, product_id } = req.body;
    // Simulate computer vision by randomly returning a count between 0 and remaining quantity + 2
    // which might trigger anti-theft
    const product = await Product.findOne({ product_id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    // Simulating detected count (just taking a random number for demo purposes)
    const detected_count = Math.floor(Math.random() * (product.quantity + 2)); 

    // 6. Anti-theft verification
    if (detected_count < product.quantity) {
      const diff = product.quantity - detected_count;
      const alert = new Alert({
        type: 'integrity',
        product_id: product.product_id,
        shelf_id: shelf_id,
        message: `Inventory Integrity Alert: Possible unauthorized removal of ${diff} items detected on Shelf ${shelf_id}.`
      });
      await alert.save();
      req.io.emit('new_alert', alert);
    }

    res.json({ message: 'Image processed', detected_count, actual_database_count: product.quantity });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Prediction AI (Optional Feature)
router.get('/predict-stock', async (req, res) => {
  try {
    const products = await Product.find();
    const predictions = await Promise.all(products.map(async p => {
      // Find all sales for this product
      const sales = await Sale.find({ product_id: p.product_id });
      let total_sold = sales.reduce((acc, curr) => acc + curr.quantity_sold, 0);
      
      // Calculate age of product tracking in days (simplified)
      const first_sale = sales.length > 0 ? sales[0].timestamp.getTime() : p.timestamp.getTime();
      const age_ms = Date.now() - first_sale;
      const days = Math.max(1, age_ms / (1000 * 60 * 60 * 24));
      
      const sales_per_day = total_sold / days;
      const days_left = sales_per_day > 0 ? Math.floor(p.quantity / sales_per_day) : 'N/A';
      
      return {
        product_name: p.product_name,
        shelf_id: p.shelf_id,
        current_quantity: p.quantity,
        sales_per_day: sales_per_day.toFixed(2),
        days_until_out: days_left
      };
    }));
    res.json(predictions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
