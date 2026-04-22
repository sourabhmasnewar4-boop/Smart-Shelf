import React, { useState, useRef, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { Camera } from 'lucide-react';

const Scanner = () => {
  const { shelves } = useSocket();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedShelf, setSelectedShelf] = useState('');
  const [status, setStatus] = useState({ message: '', type: '' });
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const allProducts = [];
    shelves.forEach(shelf => {
      if (shelf.products) {
        allProducts.push(...shelf.products);
      }
    });
    setProducts(allProducts);
  }, [shelves]);

  const handleProductChange = (e) => {
    const val = e.target.value;
    setSelectedProduct(val);
    const prod = products.find(p => p.product_id === val);
    if (prod) {
      setSelectedShelf(prod.shelf_id);
    } else {
      setSelectedShelf('');
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!selectedProduct) {
      setStatus({ message: 'Please select a product first', type: 'warning' });
      return;
    }

    setStatus({ message: 'Processing Image via AI...', type: 'warning' });
    
    // Simulate image upload
    const formData = new FormData();
    formData.append('image', file);
    formData.append('product_id', selectedProduct);
    formData.append('shelf_id', selectedShelf);

    try {
      const res = await fetch('http://localhost:5000/api/scan-shelf', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ message: data.message, type: 'success' });
        setResult(data);
      } else {
        setStatus({ message: data.message || data.error, type: 'danger' });
      }
    } catch (err) {
      setStatus({ message: 'Server error processing image', type: 'danger' });
    }
  };

  return (
    <div>
      <h1>AI Shelf Scanner Simulation</h1>
      <p>Upload a picture of a shelf to automatically detect remaining quantities and run integrity checks.</p>

      <div className="glass-card" style={{ maxWidth: '600px', marginTop: '24px' }}>
        {status.message && (
          <div className={`alert-pill alert-${status.type}`}>
            {status.message}
          </div>
        )}
        
        <div className="form-group">
          <label>Target Product</label>
          <select 
            className="form-input" 
            value={selectedProduct} 
            onChange={handleProductChange}
          >
            <option value="">-- Select Product Being Scanned --</option>
            {products.map(p => (
              <option key={p.product_id} value={p.product_id}>
                {p.product_name} (Shelf: {p.shelf_id})
              </option>
            ))}
          </select>
        </div>

        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handleFileChange}
        />

        <div 
          onClick={handleUploadClick}
          style={{
            border: '2px dashed var(--glass-border)',
            borderRadius: '16px',
            padding: '48px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            background: 'rgba(15, 23, 42, 0.4)'
          }}
          onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
          onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
        >
          <Camera size={48} color="var(--primary)" style={{ marginBottom: '16px' }} />
          <h3>Click to Upload Shelf Image</h3>
          <p>Mock computer vision will simulate object detection.</p>
        </div>

        {result && (
          <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '12px' }}>AI Detection Results:</h4>
            <p><strong>Detected Objects:</strong> {result.detected_count}</p>
            <p><strong>System Expected:</strong> {result.actual_database_count}</p>
            {result.detected_count < result.actual_database_count && (
              <p style={{ color: 'var(--danger)', marginTop: '8px' }}>
                Integrity Anomaly Detected! Expected {result.actual_database_count} but found {result.detected_count}. An alert has been generated.
              </p>
            )}
            {result.detected_count >= result.actual_database_count && (
              <p style={{ color: 'var(--success)', marginTop: '8px' }}>
                Inventory counts match or exceed expected stock!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Scanner;
