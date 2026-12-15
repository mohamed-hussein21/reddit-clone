// editted: Local illustrations are no longer needed for products without photos.
export default function ProductImage({ product }) {
  if (!product.imageUrl) {
    return <div className="product-image market-muted">No image</div>;
  }

  return <img className="product-image" src={product.imageUrl} alt={product.title} />;
}
