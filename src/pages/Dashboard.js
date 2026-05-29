import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../api/axios';
import './Dashboard.css';

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6',
  shipped: '#06b6d4', delivered: '#22c55e', cancelled: '#ef4444',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data))
      .catch(() => {
        // fallback mock data for demo
        setStats({
          stats: { totalUsers: 48, totalProducts: 32, totalOrders: 127, totalRevenue: 28450 },
          recentOrders: [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const chartData = [
    { month: 'Jan', revenue: 3200 }, { month: 'Feb', revenue: 4800 },
    { month: 'Mar', revenue: 3900 }, { month: 'Apr', revenue: 6100 },
    { month: 'May', revenue: 5400 }, { month: 'Jun', revenue: 7200 },
    { month: 'Jul', revenue: 8900 },
  ];

  if (loading) return <div className="page"><p className="loading">Loading dashboard...</p></div>;

  const { stats: s, recentOrders } = stats;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's what's happening.</p>
        </div>
        <Link to="/products/new" className="btn-primary">+ Add Product</Link>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {[
          { label: 'Total Revenue', value: `GH₵ ${s.totalRevenue?.toLocaleString() || 0}`, icon: '💰', color: '#22c55e', change: '+12%' },
          { label: 'Total Orders', value: s.totalOrders, icon: '📋', color: '#3b82f6', change: '+8%' },
          { label: 'Total Products', value: s.totalProducts, icon: '👟', color: '#e8500a', change: '+3' },
          { label: 'Customers', value: s.totalUsers, icon: '👥', color: '#8b5cf6', change: '+5 this week' },
        ].map((card, i) => (
          <div className="stat-card card" key={i}>
            <div className="stat-top">
              <div>
                <p className="stat-label">{card.label}</p>
                <p className="stat-value">{card.value}</p>
              </div>
              <div className="stat-icon" style={{ background: card.color + '20', color: card.color }}>
                {card.icon}
              </div>
            </div>
            <p className="stat-change"><span style={{ color: '#22c55e' }}>↑</span> {card.change} this month</p>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Revenue Chart */}
        <div className="card chart-card">
          <div className="card-header">
            <h2>Revenue Overview</h2>
            <span className="chart-period">Last 7 months</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `₵${v}`} />
              <Tooltip formatter={v => [`GH₵ ${v}`, 'Revenue']} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="revenue" fill="#e8500a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Links */}
        <div className="card quick-card">
          <div className="card-header"><h2>Quick Actions</h2></div>
          <div className="quick-links">
            {[
              { to: '/products/new', icon: '➕', label: 'Add New Shoe', desc: 'Upload a product' },
              { to: '/orders', icon: '📦', label: 'View Orders', desc: 'Manage all orders' },
              { to: '/customers', icon: '👥', label: 'Customers', desc: 'View all accounts' },
              { to: '/products', icon: '👟', label: 'Products', desc: 'Manage inventory' },
            ].map((q, i) => (
              <Link to={q.to} className="quick-link" key={i}>
                <span className="quick-icon">{q.icon}</span>
                <div>
                  <p className="quick-label">{q.label}</p>
                  <p className="quick-desc">{q.desc}</p>
                </div>
                <span className="quick-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card recent-orders">
        <div className="card-header">
          <h2>Recent Orders</h2>
          <Link to="/orders" className="see-all">See All →</Link>
        </div>
        {recentOrders?.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order._id}>
                    <td><code className="order-id">#{order._id.slice(-6).toUpperCase()}</code></td>
                    <td>
                      <p style={{ fontWeight: 600 }}>{order.customerInfo?.name}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>{order.customerInfo?.email}</p>
                    </td>
                    <td><strong>GH₵ {order.total?.toFixed(2)}</strong></td>
                    <td><span className={`badge badge-${order.payment?.status}`}>{order.payment?.status}</span></td>
                    <td><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <span>📋</span>
            <p>No orders yet. Orders will appear here once customers start buying.</p>
          </div>
        )}
      </div>
    </div>
  );
}
