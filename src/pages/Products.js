import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [deleteId, setDeleteId] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (search) params.search = search;
      const { data } = await api.get('/products', { params });
      setProducts(data.products);
    } catch { toast.error('Failed to load products.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [category, search]);

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      toast.success('Product deleted.');
      setDeleteId(null);
      fetch();
    } catch { toast.error('Failed to delete product.'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} shoe{products.length !== 1 ? 's' : ''} in store</p>
        </div>
        <Link to="/products/new" className="btn-primary">+ Add New Shoe</Link>
      </div>

      {/* Filters */}
      <div className="card filter-bar">
        <input
          type="text"
          placeholder="🔍  Search by name or brand..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tabs">
          {['all', 'kids', 'adults'].map(c => (
            <button
              key={c}
              className={`filter-tab ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="card">
        {loading ? (
          <div className="empty-state"><p>Loading products...</p></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span>👟</span>
            <p>No products found. <Link to="/products/new" style={{ color: 'var(--orange)' }}>Add your first shoe →</Link></p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Sizes</th>
                  <th>Stock</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="product-cell">
                        <img src={p.image?.startsWith('/uploads') ? `http://localhost:5000${p.image}` : p.image} alt={p.name} className="product-thumb" />
                        <div>
                          <p className="product-name">{p.name}</p>
                          <p className="product-brand">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge badge-${p.category === 'kids' ? 'confirmed' : 'processing'}`}>{p.category}</span></td>
                    <td>
                      <strong>GH₵ {p.price}</strong>
                      {p.originalPrice > p.price && (
                        <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textDecoration: 'line-through' }}>GH₵ {p.originalPrice}</p>
                      )}
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>{p.sizes?.join(', ')}</td>
                    <td>
                      <span className={`badge badge-${p.inStock ? 'active' : 'inactive'}`}>
                        {p.inStock ? 'In Stock' : 'Out'}
                      </span>
                    </td>
                    <td>{p.isFeatured ? '⭐' : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link to={`/products/edit/${p._id}`} className="btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>Edit</Link>
                        <button className="btn-danger" onClick={() => setDeleteId(p._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Product</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--gray-600)' }}>Are you sure you want to delete this product? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn-danger" style={{ padding: '10px 20px' }} onClick={handleDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
