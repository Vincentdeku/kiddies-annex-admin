import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './ProductForm.css';

const defaultForm = {
  name: '', brand: '', description: '', category: 'kids', gender: 'unisex',
  price: '', originalPrice: '', sizes: '', colors: '', features: '',
  inStock: true, isNew: false, isFeatured: false,
};

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/products/${id}`).then(({ data }) => {
        const p = data.product;
        setForm({
          name: p.name, brand: p.brand, description: p.description,
          category: p.category, gender: p.gender, price: p.price,
          originalPrice: p.originalPrice || '',
          sizes: p.sizes.join(', '),
          colors: p.colors.join(', '),
          features: p.features.join(', '),
          inStock: p.inStock, isNew: p.isNew, isFeatured: p.isFeatured,
        });
        setImagePreview(p.image?.startsWith('/uploads') ? `http://localhost:5000${p.image}` : p.image);
      }).catch(() => toast.error('Failed to load product.'));
    }
  }, [id]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImage = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.brand || !form.price || !form.sizes || !form.colors) {
      toast.error('Please fill in all required fields.'); return;
    }
    if (!isEdit && !imageFile) { toast.error('Please upload a product image.'); return; }

    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'sizes') fd.append(k, JSON.stringify(v.split(',').map(s => Number(s.trim()))));
        else if (k === 'colors' || k === 'features') fd.append(k, JSON.stringify(v.split(',').map(s => s.trim()).filter(Boolean)));
        else fd.append(k, v);
      });
      if (imageFile) fd.append('image', imageFile);

      if (isEdit) {
        await api.put(`/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated!');
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product added!');
      }
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Product' : 'Add New Shoe'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update product details' : 'Fill in the details to add a shoe to your store'}</p>
        </div>
        <button className="btn-outline" onClick={() => navigate('/products')}>← Back</button>
      </div>

      <form onSubmit={handleSubmit} className="product-form-layout">
        {/* Left column */}
        <div className="form-left">
          {/* Basic Info */}
          <div className="card form-card">
            <h3>Basic Information</h3>
            <div className="form-grid-2">
              <div className="field">
                <label>Shoe Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Nike Air Max 270" />
              </div>
              <div className="field">
                <label>Brand *</label>
                <input name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Nike" />
              </div>
            </div>
            <div className="field">
              <label>Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe the shoe..." />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Category *</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  <option value="kids">Kids</option>
                  <option value="adults">Adults</option>
                </select>
              </div>
              <div className="field">
                <label>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option value="unisex">Unisex</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="card form-card">
            <h3>Pricing</h3>
            <div className="form-grid-2">
              <div className="field">
                <label>Price (GH₵) *</label>
                <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="e.g. 450" />
              </div>
              <div className="field">
                <label>Original Price (GH₵) <span className="optional">optional — for sale</span></label>
                <input name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} placeholder="e.g. 550" />
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="card form-card">
            <h3>Sizes & Colors</h3>
            <div className="field">
              <label>Sizes * <span className="optional">comma separated</span></label>
              <input name="sizes" value={form.sizes} onChange={handleChange} placeholder="e.g. 38, 39, 40, 41, 42, 43" />
            </div>
            <div className="field">
              <label>Colors * <span className="optional">comma separated</span></label>
              <input name="colors" value={form.colors} onChange={handleChange} placeholder="e.g. Black/White, Navy/Gold" />
            </div>
            <div className="field">
              <label>Features <span className="optional">comma separated</span></label>
              <input name="features" value={form.features} onChange={handleChange} placeholder="e.g. Air cushioning, Rubber outsole" />
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="form-right">
          {/* Image Upload */}
          <div className="card form-card">
            <h3>Product Image</h3>
            <div className="image-upload-area" onClick={() => document.getElementById('img-input').click()}>
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="img-preview" />
              ) : (
                <div className="upload-placeholder">
                  <span>📸</span>
                  <p>Click to upload image</p>
                  <small>JPEG, PNG or WebP · Max 5MB</small>
                </div>
              )}
            </div>
            <input id="img-input" type="file" accept="image/*" onChange={handleImage} hidden />
            {imagePreview && (
              <button type="button" className="btn-outline change-img-btn" onClick={() => document.getElementById('img-input').click()}>
                Change Image
              </button>
            )}
          </div>

          {/* Flags */}
          <div className="card form-card">
            <h3>Settings</h3>
            <div className="toggle-list">
              {[
                { name: 'inStock', label: 'In Stock', desc: 'Product is available for purchase' },
                { name: 'isNew', label: 'New Arrival', desc: 'Show "New" badge on product' },
                { name: 'isFeatured', label: 'Featured', desc: 'Show on homepage featured section' },
              ].map(t => (
                <label className="toggle-row" key={t.name}>
                  <div>
                    <p className="toggle-label">{t.label}</p>
                    <p className="toggle-desc">{t.desc}</p>
                  </div>
                  <div className={`toggle ${form[t.name] ? 'on' : ''}`} onClick={() => setForm(f => ({ ...f, [t.name]: !f[t.name] }))}>
                    <div className="toggle-thumb" />
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button type="submit" className="btn-primary submit-btn" disabled={loading}>
            {loading ? '⏳ Saving...' : isEdit ? '✅ Update Product' : '✅ Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
