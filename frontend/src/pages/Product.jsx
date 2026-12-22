
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";

import { getProducts,getCategories,getErrorMessage,} from "../api/api";

import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import { useCart } from "../context/CartContext";

export default function Product() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1
  });
  const [error, setError] = useState("");

  const { addItem } = useCart();

  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productData, categoryData] = await Promise.all([
          getProducts(pagination.currentPage),
          getCategories()
        ]);

        setProducts(productData.products || []);

        setPagination(productData.pagination || {
          currentPage: pagination.currentPage,
          totalPages: 1
        });

        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.categories || []
        );

      } catch (error) {
        setError(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [pagination.currentPage]);

  const filtered = useMemo(() => {
    const normalizedSearch = search.toLowerCase();
    const normalizedCategory = category.toLowerCase();

    let list = products.filter((product) => {
      const matchesSearch = (product.name || "")
        .toLowerCase()
        .includes(normalizedSearch);

      const productCat =
        typeof product.category === "string"
          ? product.category.toLowerCase()
          : (product.category?.name || "").toLowerCase();

      const matchesCategory =
        !category ||
        productCat === normalizedCategory ||
        product.category?._id === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, search, category, sort]);

  const add = async (id) => {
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
  };

  const updateCategoryParam = (value) => {
    const next = {};

    if (value) next.category = value;
    if (search) next.search = search;

    setParams(next);
  };

  return (
    <main className="container page-section">
      <div className="page-title">
        <span className="eyebrow">THE SHOPSPHERE COLLECTION</span>
        <h1> {search
            ? `Results for “${search}”`
            : "All products"}
        </h1>

        <p>Explore the products selected for your everyday.</p>
      </div>
      <div className="filters">
        <label>
          Category
          <select
            value={category}
            onChange={(e) => updateCategoryParam(e.target.value)}>
            <option value="">All categories</option>

            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Sort by

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}>

            <option value="newest">Default</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>

        <span className="result-count">
          {filtered.length} products
        </span>

      </div>

      {loading
       ? (<Loader />)
       : error 
       ? (<p className="error-message">{error}</p>)
       : filtered.length > 0 
       ? (
        <div className="product-grid">

          {filtered.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onAdd={add} />
          ))}

        </div>

      ) : (

        <div className="empty-state">
          <h2>No products found</h2>
          <p>Try another search or category.</p>

          <Link className="button button-dark" to="/products">
            Clear filter
          </Link>
        </div>

      )}

      {!loading && pagination.totalPages > 1 && (
        <div className="pagination">
          <button type="button" onClick={() => {
             setPagination((prev) => ({
              ...prev,
              currentPage: prev.currentPage - 1
            }))
          }}
            disabled={pagination.currentPage === 1}>
            Previous
          </button>

          <span>
            {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button type="button" onClick={() =>{
           setPagination((prev) => ({
              ...prev,
              currentPage: prev.currentPage + 1
            }))
          }}
            disabled={pagination.currentPage === pagination.totalPages}>
            Next
          </button>

        </div>
      )}

    </main>
  );
}