import React, { useEffect } from 'react';
import { useSocket } from '../context/SocketContext';

const DigitalTwin = () => {
  const { shelves, setShelves } = useSocket();

  useEffect(() => {
    fetch('http://localhost:5000/api/shelves')
      .then(res => res.json())
      .then(data => setShelves(data));
  }, [setShelves]);

  return (
    <div>
      <h1>Digital Twin - Virtual Shelves</h1>
      <p>Real-time visual representation of physical shelves.</p>

      <div className="grid-container">
        {shelves.length === 0 && <p>No shelves configured. Please add stock.</p>}
        {shelves.map((shelf) => (
          <div key={shelf.shelf_id} className="glass-card" style={{ paddingBottom: '40px' }}>
            <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
              Shelf: {shelf.shelf_id} 
              <span style={{ float: 'right', fontSize: '14px', color: '#94a3b8' }}>
                {shelf.current_quantity} / {shelf.capacity}
              </span>
            </h3>
            
            <div className="shelf">
              <span className="shelf-title">{shelf.product_type}</span>
              {/* Render products */}
              {shelf.products?.map((prod) => {
                const isExpired = new Date(prod.expiry_date) < new Date();
                return Array.from({ length: prod.quantity }).map((_, i) => (
                  <div key={`${prod.product_id}-${i}`} className={`product-item ${isExpired ? 'expired' : ''}`} title={`${prod.product_name} ${isExpired ? '(EXPIRED)' : ''}`}></div>
                ));
              })}
              {/* Fill remaining capacity with empty slots visually up to a reasonable limit for ui sake */}
              {Array.from({ length: Math.min(20, shelf.capacity - shelf.current_quantity) }).map((_, i) => (
                <div key={`empty-${i}`} className="product-item empty"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DigitalTwin;
