import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import DigitalTwin from './pages/DigitalTwin';
import StockIn from './pages/StockIn';
import Billing from './pages/Billing';
import Scanner from './pages/Scanner';

function App() {
  return (
    <SocketProvider>
      <Router>
        <div className="app-container">
          <Sidebar />
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/twin" element={<DigitalTwin />} />
              <Route path="/stock-in" element={<StockIn />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/scanner" element={<Scanner />} />
            </Routes>
          </div>
        </div>
      </Router>
    </SocketProvider>
  );
}

export default App;
