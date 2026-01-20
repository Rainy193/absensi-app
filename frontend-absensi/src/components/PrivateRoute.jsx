import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
  // Cek apakah ada token di localStorage
  const token = localStorage.getItem("token");

  // Jika token ada, izinkan masuk (Outlet). Jika tidak, tendang ke Login.
  return token ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;