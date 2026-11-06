import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import PageLoader from "../components/loading";

const ProtectedRoute = () => {
  const { user, isLoading } = useAuth();

  console.log("user")
  console.log(user)

  // Optional: while checking auth
  if (isLoading) return (  
    <div className="flex items-center justify-center min-h-screen">
      <PageLoader
      label="Checking authentication"
      />
    </div>
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;