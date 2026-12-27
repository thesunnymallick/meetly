import React, { Suspense } from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Footer from "../Footer/Footer";
import Header from "../Header/Header";
import Loader from "../Loader/Loader";

// Shell for every signed-in page. Sends visitors to login and back again.
const AppLayout = () => {
  const { authReady, userInfo } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!authReady) return <Loader fullPage />;
  if (!userInfo.userId) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="page">
      <Header />
      <main className="container">
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default AppLayout;
