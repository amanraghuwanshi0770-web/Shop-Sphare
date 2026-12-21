import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCategories, getSubcategories, getProducts, getErrorMessage } from "../api/api";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import { useCart } from "../context/CartContext";

export default function Categories() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const [categoryData, productData, subcategoryData] =
          await Promise.all([
            getCategories(),
            getProducts(),
            id
              ? getSubcategories(id)
              : Promise.resolve({ categories: [] }),
          ]);

        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.categories || []
        );

        setProducts(productData.products || []);
        setSubcategories(
          subcategoryData.categories || []
        );
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const add = async (productId) => {
    try {
      await addItem(productId);
      alert("Added to cart");
    } catch (err) {
      if (err?.response?.status === 401) {
        navigate("/login");
      } else {
        alert(getErrorMessage(err));
      }
    }
  };

  const selected = categories.find((category) => category._id === id);

  const related = products.filter((product) => {
    const productCat =
      typeof product.category === "string"
        ? product.category.toLowerCase()
        : (product.category?.name || "").toLowerCase();
    return (
      (selected?.name && productCat === selected.name.toLowerCase()) ||
      product.category === id ||
      product.category?._id === id
    );
  });

  const visibleCategories = id ? subcategories : categories;

  return (
    <main className="container page-section">
      <div className="page-title">
        <span className="eyebrow"> FIND YOUR CATEGORY </span>

        <h1> {selected?.name || "Categories"} </h1>

        <p> Browse collections and find what you need.</p>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <div>
          {visibleCategories.length > 0 ? (
            <div className="category-grid">
              {visibleCategories.map((category) => (
                <Link className="category-tile" key={category._id} to={`/categories/${category._id}`}>
                  <span> {category.name?.slice(0, 1).toUpperCase()} </span>

                  <h3> {category.name} </h3>

                  <small> Browse category → </small>
                </Link>
              ))}
            </div>
          ) : !id ? (
            <p className="muted">No categories available yet.</p>
          ) : null}

          {id && (
            <div>
              <h2 className="subheading"> Products in {selected?.name}</h2>
              <div className="product-grid">
                {related.map((product) => (
                  <ProductCard key={product._id} product={product} onAdd={add} />
                ))}
              </div>

              {!related.length && (
                <p className="muted"> No products are assigned to this category yet.</p>
              )}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
