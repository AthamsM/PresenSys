import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    sessionStorage.setItem("loggedOut", "1");
    navigate("/", { replace: true });
  }, [navigate]);

  return null;
}
