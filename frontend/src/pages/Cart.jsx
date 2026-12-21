
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {getCart,updateCartItem,removeCartItem,getErrorMessage,} from "../api/api";
import { useCart } from "../context/CartContext"
import Loader from "../components/Loader";

const pic = (product) => {
  let value = Array.isArray(product?.image)
    ? product.image[0]
    : product?.image;

  if (!value) {
    return "https://placehold.co/120?text=Item";
  }

  if (/^https?:/.test(value)) {
    return value;
  }

  return `${
    import.meta.env.VITE_API_URL || "http://localhost:5000"
  }${value.startsWith("/") ? "" : "/"}${value}`;
};


export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { refreshCart } = useCart();
  const navigate = useNavigate();

  const load = async () => {
    setError("");
    try {
      const data = await getCart();
      setCart(data.cart || { products: [] });
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = async (item, quantity) => {
    if (!item.product?._id) return;
    setError("");
    try {
      await updateCartItem(
        cart._id,
        item.product._id,
        Number(quantity)
      );

      await load();
      await refreshCart();
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const remove = async (item) => {
    if (!item.product?._id) return;
    setError("");
    try {
      await removeCartItem(
        cart._id,
        item.product._id
      );

      await load();
      await refreshCart();
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const items = (cart?.products || []).filter((item) => item.product);

  const total = items.reduce(
    (sum, item) =>
      sum + (item.product?.price || 0) * item.quantity,
    0
  );

  if (loading) {
    return <Loader />;
  }

  return (
    <main className="container page-section">

      <div className="page-title">
        <span className="eyebrow">
          YOUR SELECTION
        </span>

        <h1>Shopping Cart</h1>
      </div>

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {!items.length ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p> Find something you love and add it here.</p>

          <Link className="button button-dark" to="/products" >
            Browse Products
          </Link>
        </div>
      ) : (

        <div className="cart-layout">
          <div className="cart-items">

            {items.map((item) => (
              <article
                className="cart-item"
                key={item._id}>

                <img src={pic(item.product)} alt={item.product?.name}/>
                <div className="cart-item-info">
                  <h3>{item.product?.name || "Product"}</h3>

                  <b>₹
                    {Number
                    ( item.product?.price || 0).toLocaleString("en-IN")}
                  </b>

                  <button className="text-button" onClick={() => remove(item)}>
                    Remove
                  </button>
                </div>

                <select aria-label="Quantity"  value={item.quantity}
                  onChange={(e) => change(item, e.target.value)}>
                  {Array.from(
                    {
                      length: Math.max(10, item.quantity),
                    },
                    (_, i) => (
                      <option key={i + 1} value={i + 1}> 
                      {i + 1}
                      </option>
                    ))}
                </select>
              </article>
            ))}
          </div>

          <aside className="summary-card">
            <h2>Order Summary</h2>

            <div>
              <span>Subtotal</span>
              <b> ₹{total.toLocaleString("en-IN")}</b>
            </div>

            <div>
              <span>Shipping</span>
              <span>Calculated by seller</span>
            </div>

            <hr />

            <div className="summary-total">
              <span>Total</span>
              <b> ₹{total.toLocaleString("en-IN")} </b>
            </div>

            <button className="button button-dark" onClick={() => navigate("/checkout")}>
              Continue to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
