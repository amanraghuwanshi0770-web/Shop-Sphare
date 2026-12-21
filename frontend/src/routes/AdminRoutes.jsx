import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AdminRoute({ children }) { 
    const { user, isAuthenticated } = useAuth(); 
    return !isAuthenticated ? <Navigate to="/login" replace /> 
    : user?.role === "admin" 
    ? children : <Navigate to="/" replace />; }
