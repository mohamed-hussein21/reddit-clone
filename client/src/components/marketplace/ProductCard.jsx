import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';

export default function ProductCard({ product, fromMine }) {
  return (
    <Link state={{ fromMine }} className="product-card" to={'/marketplace/' + product._id}>
      <ProductImage product={product} />
      <div className="product-info">
        <strong>{product.price.toLocaleString('en-US')} EGP</strong>
        <h2>{product.title}</h2>
        {fromMine && <b>{product.status === 'sold' ? 'Sold' : 'Available'}</b>}
        <p className="market-muted">
          <span className="market-condition">{product.condition}</span> · {product.seller ? 'u/' + product.seller.username : 'Seller unavailable'}
        </p>
      </div>
    </Link>
  );
}
