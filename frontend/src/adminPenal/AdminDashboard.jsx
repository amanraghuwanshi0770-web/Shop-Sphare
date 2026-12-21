import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, getCategories, getErrorMessage } from "../api/api";
import Loader from "../components/Loader";

function AdminDashboard() {
  const [counts, setCounts] = useState({ products: 0, categories: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([productData, categoryData]) => {
        const products = productData?.products || [];
        const categories = Array.isArray(categoryData)
          ? categoryData
          : categoryData?.categories || [];
        setCounts({ products: products.length, categories: categories.length });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <section>
      {error && <p className="error-message">{error}</p>}
      <div className="category-grid">
        <Link className="category-tile" to="/admin/products">
          <span>P</span>
          <h3>{counts.products} Products</h3>
          <small>Manage products →</small>
        </Link>
        <Link className="category-tile" to="/admin/categories">
          <span>C</span>
          <h3>{counts.categories} Categories</h3>
          <small>Manage categories →</small>
        </Link>
      </div>
    </section>
  );
}

export default AdminDashboard;
