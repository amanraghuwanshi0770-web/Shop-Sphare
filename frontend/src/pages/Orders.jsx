import { useEffect, useState } from "react";
import { getMyOrders, getErrorMessage } from "../api/api";
import Loader from "../components/Loader";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then((data) => {
        setOrders(data.Orders || []);
      })
      .catch((error) => {
        setError(getErrorMessage(error));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="container page-section">
      <div className="page-title">
        <span className="eyebrow">YOUR SHOPPING ACTIVITY</span>
        <h1>My orders</h1>
      </div>

      {loading 
      ?( <Loader />)
      : error 
      ? ( <p className="error-message">{error}</p>) 
      : orders.length > 0 
      ? (orders.map((order) => (
          <article className="order-card" key={order._id}>
            <div className="order-head">

              <b> Order #{order._id.slice(-8).toUpperCase()}</b>

              <span className="status-pill"> {order.status}</span>
            </div>

            <p>{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>

            <div className="order-lines">
              {order.products.map((item, index) => (
                <p key={index}>{item.product?.name || "Product"} × {item.quantity}</p>
              ))}
            </div>

            <strong>Total: ₹{Number(order.totalPrice).toLocaleString("en-IN")}</strong>
            <p className="muted"> Ship to: {order.shippingAddress} </p>
          </article>
        ))
      ) 
      :(
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
        </div>
      )}
    </main>
  );
}
