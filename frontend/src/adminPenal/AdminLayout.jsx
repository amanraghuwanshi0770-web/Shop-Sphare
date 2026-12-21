import { NavLink, Outlet } from "react-router-dom";

function AdminLayout() {
  const linkStyle = ({ isActive }) => ({
    padding: "0.6rem 1.1rem",
    borderRadius: "8px",
    textDecoration: "none",
    fontWeight: 600,
    color: isActive ? "#0b0f19" : "inherit",
    background: isActive ? "#d4af37" : "rgba(255,255,255,0.06)",
  });

  return (
    <main className="container page-section">
      <div className="page-title">
        <span className="eyebrow">SHOPSPHERE ADMIN</span>
        <h1>Admin Panel</h1>
      </div>

      <nav style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "2rem" }}>
        <NavLink end to="/admin" style={linkStyle}>Dashboard</NavLink>
        <NavLink to="/admin/products" style={linkStyle}>Products</NavLink>
        <NavLink to="/admin/categories" style={linkStyle}>Categories</NavLink>
      </nav>

      <Outlet />
    </main>
  );
}

export default AdminLayout;
