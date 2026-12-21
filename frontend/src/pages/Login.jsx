import { useState } from "react";
import { Link,useNavigate, useLocation,} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ErrorMessage from "../components/ErrorMessage";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login({ email, password});
      navigate(
        result.user?.role === "admin"
          ? "/admin"
          : location.state?.from || "/"
      )

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Check your details."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow"> WELCOME TO SHOPSPHERE</span>
        <h1>Welcome back</h1>
        <p> Sign in to continue shopping.</p>
        <ErrorMessage message={error} />

        <label>Email Address
           <input type="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter email.."/>
        </label>

        <label>Password
          <input type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"/>
        </label>

        <button className="button button-dark" disabled={loading}>
          {loading 
          ? "Signing in..." 
          : "Login"}
        </button>

        <p className="auth-switch">New to ShopSphere?{" "}
          <Link to="/register"> Create an account</Link>
        </p>
        
      </form>
    </main>
  );
}
