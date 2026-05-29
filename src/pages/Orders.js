import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './Orders.css';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const { data } = await api.get('/orders', { params });
      setOrders(data.orders);
    } catch { toast.error('Failed to load orders.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${status}`);
      setSelected(prev => prev ? { ...prev, status } : null);
      fetchOrders();
    } catch { toast.error('Failed to update status.'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="card filter-bar" style={{ marginBottom: 20 }}>
        {['all', ...STATUSES].map(s => (
          <button
            key={s}
            className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state"><p>Loading orders...</p></div>
        ) : orders.length === 0 ? (
          <div className="empty-state"><span>📋</span><p>No orders found.</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id}>
                    <td><code className="order-id">#{order._id.slice(-6).toUpperCase()}</code></td>
                    <td>
                      <p style={{ fontWeight: 600 }}>{order.customerInfo?.name || order.customer?.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{order.customerInfo?.phone}</p>
                    </td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{order.items?.length} item(s)</td>
                    <td><strong>GH₵ {order.total?.toFixed(2)}</strong></td>
                    <td><span className={`badge badge-${order.payment?.status}`}>{order.payment?.status}</span></td>
                    <td><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setSelected(order)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal order-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order #{selected._id.slice(-6).toUpperCase()}</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              {/* Customer */}
              <div className="order-section">
                <h4>Customer</h4>
                <p><strong>{selected.customerInfo?.name}</strong></p>
                <p>{selected.customerInfo?.email}</p>
                <p>{selected.customerInfo?.phone}</p>
              </div>

              {/* Delivery */}
              <div className="order-section">
                <h4>Delivery Address</h4>
                <p>{selected.deliveryAddress?.address}</p>
                <p>{selected.deliveryAddress?.city}, {selected.deliveryAddress?.region}</p>
              </div>

              {/* Items */}
              <div className="order-section">
                <h4>Items</h4>
                {selected.items?.map((item, i) => (
                  <div className="order-item-row" key={i}>
                    <img src={item.image?.startsWith('/uploads') ? `http://localhost:5000${item.image}` : item.image} alt={item.name} />
                    <div>
                      <p className="oi-name">{item.name}</p>
                      <p className="oi-meta">Size {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}</p>
                    </div>
                    <strong>GH₵ {(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                ))}
              </div>

              {/* Payment */}
              <div className="order-section">
                <h4>Payment</h4>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <span className={`badge badge-${selected.payment?.status}`}>{selected.payment?.status}</span>
                  <span>MoMo: {selected.payment?.momoNumber}</span>
                  <strong>Total: GH₵ {selected.total?.toFixed(2)}</strong>
                </div>
              </div>

              {/* Update Status */}
              <div className="order-section">
                <h4>Update Order Status</h4>
                <div className="status-buttons">
                  {STATUSES.map(s => (
                    <button
                      key={s}
                      className={`status-btn ${selected.status === s ? 'current' : ''}`}
                      onClick={() => handleStatusUpdate(selected._id, s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
