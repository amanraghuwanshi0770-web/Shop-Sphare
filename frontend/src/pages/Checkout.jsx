
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {getCart,createOrder,getErrorMessage,} from "../api/api";
import Loader from "../components/Loader";
import { useCart } from "../context/CartContext";

export default function Checkout() {

  const [cart, setCart] = useState(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { refreshCart } = useCart();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const data = await getCart();

        setCart(data.cart);
      } catch (error) {
        setError(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const items = (cart?.products || []).filter((item) => item.product);

  const total = items.reduce((sum, item) =>
      sum + (item.product?.price || 0) * item.quantity, 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!items.length) {
      setError("Your cart is empty");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await createOrder({products: items.map((item) => 
        ({
          product: item.product._id,
          quantity: item.quantity,
        })),
        shippingAddress: address,
        totalPrice: total,
      });

      await refreshCart();
      navigate("/orders");

    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader/>
  }

  return (
    <main className="container page-section">
      <div className="page-title">
        <span className="eyebrow"> ALMOST THERE </span>
        <h1>Checkout</h1>
      </div>

      <form className="checkout-card" onSubmit={submit}>
        <label>Shipping Address

          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows="4" required
            placeholder="Enter complete delivery address"/>
        </label>

        <div className="summary-total">
          <span>Order Total</span>
          <b> ₹{total.toLocaleString("en-IN")}</b>
        </div>

        <p className="muted">
          Orders are placed with the backend's default
          Pending status. No online payment gateway is connected.
        </p>

        {error && (<p className="error-message">{error}</p>)}

        <button className="button button-dark"
          disabled={saving || !items.length}>
          {saving ? "Placing order..." : "Place Order"}
        </button>
      </form>
    </main>
  );
}
