import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {FiArrowRight,FiTruck,FiShield,FiHeadphones,} from "react-icons/fi";
import {getProducts,getMainCategories,getErrorMessage,} from "../api/api";

import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import { useCart } from "../context/CartContext";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getMainCategories(),
        ]);

        setProducts(productData.products || []);
        setCategories(categoryData.categories || []);

      } catch (error) {
        setError(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const add = async (id) => {
    try {
      await addItem(id);
      alert("Product added to cart");
    } catch (error) {
      if (error?.response?.status === 401) {
        navigate("/login");
      } else {
        alert(getErrorMessage(error));
      }
    }
  };

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"> THE EVERYDAY COLLECTION </span>

          <h1>Find your next<br/><div>favourite thing.</div> </h1>

          <p>Thoughtfully selected products, everyday essentials
            and a shopping experience made simple.</p>

          <Link className="button button-light "to="/products">Explore products<FiArrowRight/></Link>
          <div className="hero-note">  Discover something good, every day.</div>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one" />
           <div className="hero-orbit orbit-two" />
            <div className="hero-circle">
            <span>SHOP</span>
            <b>SPHERE</b>
            <small>GOOD THINGS. BETTER DAYS.</small>
          </div>

          <div className="hero-sticker">
            YOUR <br/> NEW <br/> FIND
          </div>
        </div>

      </section>

      <section className="benefits">
        <div>
          <FiTruck />
          <span>
            <b>Reliable delivery</b>
            <small>Order with confidence</small>
          </span>
        </div>

        <div>
          <FiShield />

          <span>
            <b>Secure experience</b>
            <small>Your account, protected</small>
          </span>
        </div>

        <div><FiHeadphones />
          <span>
            <b>Here to help</b>
            <small>Customer-first shopping</small>
          </span>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              BROWSE BY INTEREST
            </span>
            <h2>Shop categories</h2>
          </div>

          <Link to="/categories" className="text-link">
            All categories
            <FiArrowRight />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link className="category-tile"
              key={category._id}
              to={`/categories/${category._id}`}>

              <span>{category.name?.slice(0, 1).toUpperCase()}</span>
              <h3>{category.name}</h3>

              <small> Explore collection<FiArrowRight/></small>
            </Link>
          ))}
        </div>

        {categories.length === 0 && !loading && (
          <p className="muted">
            Categories will appear here when available.
          </p>
        )}
      </section>

      <section className="section container section-tint">
        <div className="section-heading">

          <div>
            <span className="eyebrow"> HANDPICKED FOR YOU </span>
            <h2>Popular products</h2>
          </div>

          <Link to="/products" className="text-link">
            View all products
            <FiArrowRight />
          </Link>
        </div>

        {loading 
        ? (<Loader />) 
        : error ? ( 
        <p className="error-message">
            {error}
        </p>

        ) : (

          <div className="product-grid">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} onAdd={add}/>
            ))}
          </div>
        )}
      </section>

      <section className="promo container">
        <div>
          <span className="eyebrow"> A BETTER WAY TO SHOP</span>
          <h2> Good finds are
            <br />
            just a click away.
          </h2>

          <p>Explore the ShopSphere collection and discover
            products that fit your day.
          </p>

          <Link className="button button-dark"to="/products">
            Start exploring
            <FiArrowRight />
          </Link>

        </div>

        <div className="promo-mark">
          S<span>✳</span>
        </div>
      </section>
    </main>
  );
}
