import { useEffect } from "react";
import { useAuth } from "../../context/auth-context";
import { Navigate } from "react-router-dom";
import { useToast } from "../../hooks/useToast";


const LogoutPage = () => {
  const { logout } = useAuth();
  const {toast} = useToast()

  useEffect(() => {
    logout();
    toast.info('Logged out successfully')
    console.log("LOGGED OUT USER")
  }, [logout]);

  return <Navigate to="/" replace />;
}


export default LogoutPage