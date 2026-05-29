import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const navItems = [
  { to: '/',         icon: '📊', label: 'Dashboard'  },
  { to: '/products', icon: '👟', label: 'Products'   },
  { to: '/orders',   icon: '📋', label: 'Orders'     },
  { to: '/customers',icon: '👥', label: 'Customers'  },
];

export default function Sidebar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <span className="logo-kids">KIDDIES KING</span>
        <span className="logo-annex">ANNEX</span>
        <span className="logo-tag">Admin</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom: admin info + logout */}
      <div className="sidebar-footer">
        <div className="admin-info">
          <div className="admin-avatar">{admin?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <p className="admin-name">{admin?.name}</p>
            <p className="admin-role">Administrator</p>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <span>⬅️</span> Logout
        </button>
      </div>
    </aside>
  );
}
