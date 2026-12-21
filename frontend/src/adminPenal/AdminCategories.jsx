import { useEffect, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getErrorMessage,
} from "../api/api";
import Loader from "../components/Loader";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [parentCategory, setParentCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    setError("");
    try {
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload = {
        name: name.trim(),
        parentCategory: parentCategory || null,
      };
      if (editingId) {
        await updateCategory(editingId, payload);
        setMessage("Category updated successfully");
      } else {
        await createCategory(payload);
        setMessage("Category created successfully");
      }
      setName("");
      setParentCategory("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name || "");
    setParentCategory(cat.parentCategory?._id || cat.parentCategory || "");
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    setError("");
    setMessage("");
    try {
      await deleteCategory(id);
      setMessage("Category deleted successfully");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <section style={{ display: "grid", gap: "2rem" }}>
      <form className="checkout-card" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Category" : "Add Category"}</h2>
        {error && <p className="error-message">{error}</p>}
        {message && <p className="in-stock">{message}</p>}

        <label>Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        <label>Parent Category (optional)
          <select value={parentCategory} onChange={(e) => setParentCategory(e.target.value)}>
            <option value="">None (Main Category)</option>
            {categories
              .filter((c) => c._id !== editingId)
              .map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
          </select>
        </label>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="button button-dark" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
          </button>
          {editingId && (
            <button type="button" className="text-button" onClick={() => { setEditingId(null); setName(""); setParentCategory(""); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div>
        <h2>All Categories ({categories.length})</h2>
        {categories.length === 0 ? (
          <p className="muted">No categories yet.</p>
        ) : (
          categories.map((cat) => (
            <article className="order-card" key={cat._id}>
              <div className="order-head">
                <b>{cat.name}</b>
                <span className="status-pill">
                  {cat.parentCategory?.name ? `Sub of ${cat.parentCategory.name}` : "Main"}
                </span>
              </div>
              <p className="muted">Slug: {cat.slug}</p>
              <div style={{ display: "flex", gap: "1rem" }}>
                <button className="text-button" onClick={() => handleEdit(cat)}>Edit</button>
                <button className="text-button" onClick={() => handleDelete(cat._id)}>Delete</button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default AdminCategories;
