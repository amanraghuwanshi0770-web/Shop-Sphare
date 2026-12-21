import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  getProductById,
  getProductReviews,
  createReview,
  getErrorMessage,
} from "../api/api";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const img = (value) => {
  value = Array.isArray(value) ? value[0] : value;

  if (!value) {
    return "https://placehold.co/700x600?text=ShopSphere";
  }

  if (/^https?:/.test(value)) {
    return value;
  }

  const baseURL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";
  return `${baseURL}${value.startsWith("/") ? "" : "/"}${value}`;
};

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    setError("");
    setReviewError("");
    setReviewSuccess("");

    Promise.allSettled([
      getProductById(id),
      getProductReviews(id),
    ])
      .then(([productResult, reviewResult]) => {
        if (productResult.status === "fulfilled") {
          setProduct(productResult.value.product || null);
        } else {
          setProduct(null);
          setError(getErrorMessage(productResult.reason));
        }

        if (reviewResult.status === "fulfilled") {
          setReviews(reviewResult.value.reviews || []);
        } else {
          setReviews([]);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!comment.trim()) {
      setReviewError("Please enter a review comment.");
      return;
    }

    try {
      await createReview(id, {
        rating: Number(rating),
        comment: comment.trim(),
      });

      const reviewData = await getProductReviews(id);
      setReviews(reviewData.reviews || []);
      setComment("");
      setReviewSuccess("Review submitted successfully!");
    } catch (err) {
      setReviewError(getErrorMessage(err));
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!product) {
    return (
      <main className="container page-section">
        <p className="error-message">{error || "Product not found"}</p>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <div className="detail-layout">
        <div className="detail-image">
          <img src={img(product.image)} alt={product.name} />
        </div>

        <div className="detail-copy">
          <span className="eyebrow">SHOPSPHERE PRODUCT</span>

          <p className="product-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <strong className="detail-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>

          <p>{product.description}</p>

          <p className={product.stock > 0 ? "in-stock" : "out-stock"}>
            {product.stock > 0
              ? `${product.stock} in stock`
              : "Out of stock"}
          </p>

          <button
            className="button button-dark"
            disabled={product.stock <= 0}
            onClick={async () => {
              if (!isAuthenticated) {
                navigate("/login");
                return;
              }
              try {
                await addItem(id);
                alert("Added to cart");
              } catch (err) {
                if (err?.response?.status === 401) {
                  navigate("/login");
                } else {
                  alert(getErrorMessage(err));
                }
              }
            }}
          >
            Add to cart
          </button>
        </div>
      </div>

      <section className="reviews">
        <h2>Customer reviews</h2>

        {reviews.length > 0 ? (
          reviews.map((review) => (
            <article className="review" key={review._id}>
              <b>{review.user?.name || "Customer"}</b>

              <span>
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </span>

              <p>{review.comment}</p>
            </article>
          ))
        ) : (
          <p className="muted">No reviews yet.</p>
        )}

        {isAuthenticated ? (
          <form className="review-form" onSubmit={submit}>
            <h3>Write a review</h3>

            {reviewError && <p className="error-message">{reviewError}</p>}
            {reviewSuccess && <p className="in-stock">{reviewSuccess}</p>}

            <label>
              Rating

              <select value={rating} onChange={(e) => setRating(e.target.value)}>
                {[5, 4, 3, 2, 1].map((number) => (
                  <option key={number} value={number}>
                    {number} stars
                  </option>
                ))}
              </select>
            </label>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              placeholder="Share your experience"
            />

            <button className="button button-dark">
              Submit review
            </button>
          </form>
        ) : (
          <p>
            <button className="text-button" onClick={() => navigate("/login")}> Login </button>
            {" "}
            to write a review.
          </p>
        )}
      </section>
    </main>
  );
}
