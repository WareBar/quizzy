import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth-context";



const GuestRoute = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <p>Loading</p>;

  // If already logged in → go to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default GuestRoute;