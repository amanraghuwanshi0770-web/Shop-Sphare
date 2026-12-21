import { Link } from "react-router-dom";
import { FiShoppingBag } from "react-icons/fi";

const imageUrl = (image) => {
  const value = Array.isArray(image) ? image[0] : image;

  if (!value) {
    return "https://placehold.co/600x500?text=ShopSphere";
  }

  if (/^https?:\/\//.test(value)) {
    return value;
  }

  return `${
    import.meta.env.VITE_API_URL || "http://localhost:5000"
  }${value.startsWith("/") ? "" : "/"}${value}`;
};

export default function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">

      <Link to={`/product/${product._id}`} className="product-image" >
        <img
          src={imageUrl(product.image)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/600x500?text=No+Image";
          }}/>

        {product.stock <= 0 && (
          <span className="stock-label">
            Out of stock
          </span>
        )}
      </Link>

      <div className="product-info">
        <p className="product-category">
          {product.category}
        </p>

        <Link to={`/product/${product._id}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="product-bottom">
          <strong>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>

          <button disabled={product.stock <= 0}
            onClick={() => onAdd?.(product._id)}
            aria-label="Add to cart">
            <FiShoppingBag />
          </button>

        </div>
      </div>
    </article>
  );
}
