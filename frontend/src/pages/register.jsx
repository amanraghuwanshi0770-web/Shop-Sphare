import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ErrorMessage from "../components/ErrorMessage";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    if (password !== confirm) {
      return setError("Passwords do not match");
    }

    setError("");
    setLoading(true);

    try {
      await register({
         name, email, password,
      });

      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">JOIN OUR COMMUNITY</span>
        <h1>Create account</h1>
        <p>Set up your ShopSphere account.</p>

        <ErrorMessage message={error} />

        <label>
          Full name
          <input
            type="text" value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Your name"/>
          </label>

        <label>
          Email address
          <input
            type="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter email"/>
        </label>

        <label>
          Password
          <input
            type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength="6"
            required
            placeholder="At least 6 characters"/>
          </label>

        <label>
          Confirm password
          <input
            type="password" value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            placeholder="Repeat password"/>
        </label>

        <button
          className="button button-dark"
          disabled={loading} >
          {loading 
          ? "Creating account..." 
          : "Create account"}
        </button>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
