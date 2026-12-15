import { useState } from 'react';
import { categories, conditions } from '../../data/productConstants';
import ProductImage from './ProductImage';

export default function ProductForm({ product, onSave, onCancel, saving }) {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');

  function chooseImage(event) {
    const file = event.target.files[0];
    // editted: don't submit an old image after clearing the file input.
    if (!file) {
      setImageFile(null);
      setPreview('');
      setError('');
      return;
    }

    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Choose a JPG or PNG up to 2 MB.');
      event.target.value = '';
      setImageFile(null);
      setPreview('');
      return;
    }

    setError('');
    setImageFile(file);
    setPreview('');
    const reader = new FileReader();
    reader.onload = function () {
      if (event.target.files[0] === file) setPreview(reader.result);
    };
    reader.onerror = function () {
      setError('Could not read this image. Choose another file.');
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = fields.get('title').trim();
    const description = fields.get('description').trim();
    if (!title || !description) {
      setError('Enter a title and description.');
      return;
    }

    onSave({
      title,
      description,
      category: fields.get('category'),
      condition: fields.get('condition'),
      price: fields.get('price'),
      imageFile,
    }, preview);
  }

  return (
    <form className="market-form" onSubmit={handleSubmit}>
      <h1>{product ? 'Edit Product' : 'Add Product'}</h1>
      <label>
        Title
        <input name="title" defaultValue={product?.title} maxLength={100} required />
      </label>
      <label>
        Price (EGP)
        <input name="price" type="number" min="0" step="0.01" defaultValue={product?.price} required />
      </label>
      <div className="market-row">
        <label>
          Category
          <select name="category" defaultValue={product?.category || ''} required>
            <option value="">Select category</option>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>
          Condition
          <select name="condition" defaultValue={product?.condition || ''} required>
            <option value="">Select condition</option>
            {conditions.map(condition => <option key={condition}>{condition}</option>)}
          </select>
        </label>
      </div>
      <label>
        Description
        <textarea name="description" defaultValue={product?.description} rows={5} maxLength={2000} required />
      </label>
      <label>
        Image (optional)
        <input type="file" accept="image/jpeg,image/png" onChange={chooseImage} />
      </label>
      <p className="market-muted">JPG or PNG, up to 2 MB</p>
      {preview && <img className="product-image" src={preview} alt="Selected product" />}
      {!preview && product && <ProductImage product={product} />}
      {error && <p role="alert">{error}</p>}
      <div className="market-actions">
        <button className="market-primary" disabled={saving || (imageFile && !preview)}>
          {product ? 'Save changes' : 'Add Product'}
        </button>
        <button type="button" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
