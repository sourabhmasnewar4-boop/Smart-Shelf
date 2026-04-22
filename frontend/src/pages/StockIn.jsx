import React, { useState } from 'react';

const StockIn = () => {
  const [formData, setFormData] = useState({
    shelf_id: '',
    product_name: '',
    quantity: '',
    expiry_date: ''
  });
  const [status, setStatus] = useState({ message: '', type: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/stock-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, quantity: parseInt(formData.quantity) })
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ message: data.message, type: 'success' });
        setFormData({ shelf_id: '', product_name: '', quantity: '', expiry_date: '' });
      } else {
        setStatus({ message: data.message || data.error, type: 'danger' });
      }
    } catch (err) {
      setStatus({ message: 'Server error', type: 'danger' });
    }
  };

  return (
    <div>
      <h1>Stock-In Module</h1>
      <p>Manually add product inventory to shelves.</p>

      <div className="glass-card" style={{ maxWidth: '600px', marginTop: '24px' }}>
        {status.message && (
          <div className={`alert-pill alert-${status.type}`}>
            {status.message}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Shelf ID (e.g. A1, A2)</label>
            <input type="text" className="form-input" required 
              value={formData.shelf_id} onChange={(e) => setFormData({...formData, shelf_id: e.target.value})} 
            />
          </div>
          <div className="form-group">
            <label>Product Name</label>
            <input type="text" className="form-input" required 
              value={formData.product_name} onChange={(e) => setFormData({...formData, product_name: e.target.value})} 
            />
          </div>
          <div className="form-group">
            <label>Quantity</label>
            <input type="number" className="form-input" required min="1"
              value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
            />
          </div>
          <div className="form-group">
            <label>Expiry Date</label>
            <input type="date" className="form-input" required 
              value={formData.expiry_date} onChange={(e) => setFormData({...formData, expiry_date: e.target.value})} 
            />
          </div>
          <button type="submit" className="btn">Add to Shelf</button>
        </form>
      </div>
    </div>
  );
};

export default StockIn;
