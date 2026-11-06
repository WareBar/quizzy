import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import PageLoader from "../components/loading";



const GuestRoute = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return (
    <PageLoader
    label="Fetching"
    />
  );

  // If already logged in → go to dashboard
  if (user) {
    return <Navigate to="/dashboard/home" replace />;
  }

  return <Outlet />;
};

export default GuestRoute;