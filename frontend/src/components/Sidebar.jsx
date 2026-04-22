import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Layers, Box, ShoppingCart, ScanLine } from 'lucide-react';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="logo">
        <Layers className="pulse" />
        SmartShelf
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <NavLink to="/" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>
        <NavLink to="/twin" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <Layers size={20} /> Digital Twin
        </NavLink>
        <NavLink to="/stock-in" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <Box size={20} /> Stock In
        </NavLink>
        <NavLink to="/billing" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <ShoppingCart size={20} /> Billing / POS
        </NavLink>
        <NavLink to="/scanner" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <ScanLine size={20} /> AI Scanner
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
