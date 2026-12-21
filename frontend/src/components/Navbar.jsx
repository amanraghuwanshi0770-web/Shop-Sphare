
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {FiSearch,FiShoppingCart,FiUser,FiMenu,FiX,FiLogOut} from "react-icons/fi";
import logoimage from "../assets/ShopSphere Global Commerce Logo.png";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { count } = useCart();

  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    navigate(`/products?search=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  };

  const signOut = () => {
    logout()
    navigate("/")
    setProfileOpen(false)
  };

  return (
    <header className="site-header">
      <div className="nav-inner">

        <Link to="/" className="brand">
          <img src={logoimage} alt="ShopSphere" />
        </Link>

        <form className="nav-search" onSubmit={search}>
          <FiSearch />

          <input type="text" value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."/>

          <button type="submit" aria-label="Search"><FiSearch /></button>
        </form>

        <button className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu">
          {menuOpen 
          ?<FiX /> 
          :<FiMenu />}
        </button>

        <nav className={`nav-links ${menuOpen 
          ? "open" 
          : ""}`}>
          <Link onClick={() => setMenuOpen(false)} to="/">Home</Link>
          <Link onClick={() => setMenuOpen(false)} to="/products">Products</Link>
          <Link onClick={() => setMenuOpen(false)} to="/categories">Categories</Link>
          <Link onClick={() => setMenuOpen(false)} to="/about">About</Link>
        </nav>

        <div className="nav-actions">
          <Link className="cart-link" to="/cart" aria-label="Cart">
            <FiShoppingCart />
            <span>Cart</span>
            {count > 0 && <b>{count}</b>}
          </Link>

          {user ? (
            <div className="profile-area">
              <button className="profile-button"
                onClick={() => setProfileOpen(!profileOpen)}>
                <FiUser />
                {user.name?.split(" ")[0]}
              </button>

              {profileOpen && (
                <div className="profile-menu">
                  <Link to="/orders" onClick={() => setProfileOpen(false)}> My Orders </Link>

                  {user.role === "admin" && (
                    <Link to="/admin" onClick={() => setProfileOpen(false)}> Admin Panel</Link>
                  )}

                  <button onClick={signOut}><FiLogOut /> Logout </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="nav-login" to="/login"> Login </Link>
          )}

        </div>
      </div>
    </header>
  );
}