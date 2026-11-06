import { useEffect } from "react";
import { useAuth } from "../../context/auth-context";
import { Navigate } from "react-router-dom";


const LogoutPage = () => {
  const { logout } = useAuth();

  useEffect(() => {
    logout();
    console.log("Signed out");
  }, [logout]);

  return <Navigate to="/" replace />;
}


export default LogoutPage