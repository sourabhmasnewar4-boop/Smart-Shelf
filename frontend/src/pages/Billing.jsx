import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';

const Billing = () => {
  const { shelves } = useSocket();
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    product_id: '',
    quantity_sold: ''
  });
  const [status, setStatus] = useState({ message: '', type: '' });

  useEffect(() => {
    // Extract products from shelves for the dropdown
    const allProducts = [];
    shelves.forEach(shelf => {
      if (shelf.products) {
        allProducts.push(...shelf.products);
      }
    });
    setProducts(allProducts);
  }, [shelves]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, quantity_sold: parseInt(formData.quantity_sold) })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ message: `Sale successful. Remaining stock: ${data.remaining_quantity}`, type: 'success' });
        setFormData({ product_id: '', quantity_sold: '' });
      } else {
        setStatus({ message: data.message || data.error, type: 'danger' });
      }
    } catch (err) {
      setStatus({ message: 'Server error', type: 'danger' });
    }
  };

  return (
    <div>
      <h1>Point of Sale (Billing)</h1>
      <p>Simulate customer checkouts to reduce inventory.</p>

      <div className="glass-card" style={{ maxWidth: '600px', marginTop: '24px' }}>
        {status.message && (
          <div className={`alert-pill alert-${status.type}`}>
            {status.message}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Product</label>
            <select 
              className="form-input" 
              required 
              value={formData.product_id} 
              onChange={(e) => setFormData({...formData, product_id: e.target.value})}
            >
              <option value="">-- Choose Product --</option>
              {products.map(p => (
                <option key={p.product_id} value={p.product_id}>
                  {p.product_name} (Shelf: {p.shelf_id}, In Stock: {p.quantity})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Quantity Sold</label>
            <input type="number" className="form-input" required min="1"
              value={formData.quantity_sold} onChange={(e) => setFormData({...formData, quantity_sold: e.target.value})} 
            />
          </div>
          <button type="submit" className="btn">Process Sale</button>
        </form>
      </div>
    </div>
  );
};

export default Billing;
