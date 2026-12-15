import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../common/ConfirmDialog';
import ProductImage from './ProductImage';
import ProductForm from './ProductForm';

export default function ProductDetails({ product, isSeller, onUpdate, onDelete, onSold, fromMine, saving }) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function saveChanges(fields) {
    const saved = await onUpdate(fields);
    if (saved) setEditing(false);
  }

  if (editing) {
    return (
      <ProductForm
        product={product}
        onSave={saveChanges} saving={saving}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <>
      <Link className="market-back" to={fromMine ? '/marketplace/mine' : '/marketplace'}>
        ← {fromMine ? 'My Products' : 'Marketplace'}
      </Link>
      <article className="product-details">
        <ProductImage product={product} />
        <div className="product-info">
          <h1>{product.title}</h1>
          <strong>{product.price.toLocaleString('en-US')} EGP</strong>
          {product.status === 'sold' && <b role="status">Sold</b>}
          <p className="market-condition">{product.category} · {product.condition}</p>
          <p className="product-description">{product.description}</p>
          <p className="market-muted">Seller: {product.seller ? 'u/' + product.seller.username : 'Unavailable'}</p>
          {isSeller && (
            <div className="market-actions">
              <button disabled={saving} onClick={() => setEditing(true)}>Edit Product</button>
              {product.status === 'available' && (
                <button disabled={saving} onClick={onSold}>Mark as Sold</button>
              )}
              {product.status === 'sold' && (
                <button disabled={saving} onClick={() => onUpdate({ status: 'available' })}>
                  Mark as Available
                </button>
              )}
              <button disabled={saving} className="market-delete" onClick={() => setConfirmDelete(true)}>Delete Product</button>
            </div>
          )}
        </div>
      </article>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete Product?"
        message={'Remove “' + product.title + '” from Marketplace?'}
        confirmLabel="Delete"
        onConfirm={async () => {
          // editted: show the error outside the dialog if deletion fails.
          if (saving) return;
          const deleted = await onDelete();
          if (!deleted) setConfirmDelete(false);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
