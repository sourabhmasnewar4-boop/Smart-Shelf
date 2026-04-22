import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const { alerts, shelves } = useSocket();
  const [dbAlerts, setDbAlerts] = useState([]);
  const [predictions, setPredictions] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/alerts')
      .then(res => res.json())
      .then(data => setDbAlerts(data));

    fetch('http://localhost:5000/api/predict-stock')
      .then(res => res.json())
      .then(data => setPredictions(data));
  }, []);

  const totalCapacity = shelves.reduce((acc, shelf) => acc + shelf.capacity, 0);
  const currentTotal = shelves.reduce((acc, shelf) => acc + shelf.current_quantity, 0);

  const displayAlerts = [...alerts, ...dbAlerts].slice(0, 5); // Unique by id eventually, but good for demo

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Simulated Sales Trend',
        data: [12, 19, 15, 25, 22, 30, 28],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top', labels: { color: '#f8fafc' } },
      title: { display: true, text: 'Weekly Sales Activity', color: '#f8fafc' },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#94a3b8' } },
    }
  };

  return (
    <div>
      <h1>Command Center</h1>
      <p style={{ marginBottom: '32px' }}>Welcome to the Smart Shelf Monitoring System.</p>

      <div className="stat-grid">
        <div className="glass-card stat-card">
          <p>Total Capacity</p>
          <div className="stat-value">{totalCapacity}</div>
        </div>
        <div className="glass-card stat-card">
          <p>Current Occupancy</p>
          <div className="stat-value">{currentTotal}</div>
        </div>
        <div className="glass-card stat-card">
          <p>Active Alerts</p>
          <div className="stat-value" style={{ color: displayAlerts.length > 0 ? '#ef4444' : '#10b981' }}>
            {displayAlerts.length}
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card">
          <Line options={chartOptions} data={chartData} />
        </div>

        <div className="glass-card">
          <h3>Recent Alerts</h3>
          {displayAlerts.length === 0 && <p>No active alerts. All good!</p>}
          {displayAlerts.map((alert, i) => (
            <div key={i} className={`alert-pill alert-${alert.type === 'integrity' || alert.type === 'expiry' ? 'danger' : 'warning'}`}>
              <div style={{ flex: 1 }}>{alert.message}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card">
        <h3>AI Stock Predictions</h3>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '12px' }}>Product</th>
              <th style={{ padding: '12px' }}>Current Qty</th>
              <th style={{ padding: '12px' }}>Sales/Day</th>
              <th style={{ padding: '12px' }}>Est. Days Left</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((p, i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '12px' }}>{p.product_name}</td>
                <td style={{ padding: '12px' }}>{p.current_quantity}</td>
                <td style={{ padding: '12px' }}>{p.sales_per_day}</td>
                <td style={{ padding: '12px', color: p.days_until_out < 3 ? '#ef4444' : '#10b981' }}>
                  {p.days_until_out} days
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
