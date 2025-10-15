import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import HomeSection from "./components/home.jsx";
import RoomsSection from "./components/RoomsSection.jsx";
import AboutSection from "./components/About.jsx";
import ContactSection from "./components/contact.jsx";
import Footer from "./components/footer.jsx";
import CartSidebar from "./components/CartSidebar.jsx";
import LoginSignup from "./components/loginSignup.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import AdminReservations from "./pages/AdminReservations.jsx";
import AdminClients from "./pages/AdminClients.jsx"


import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const fontStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap');
  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    scroll-behavior: smooth;
  }
  h1, h2, h3, h4, h5, h6 {
    font-family: 'Playfair Display', serif;
  }
  .transition-all {
    transition: all 0.3s ease;
  }
  .duration-300 {
    transition-duration: 300ms;
  }
`;

function Layout({ children, toggleCart, cartCount }) {
  const location = useLocation();
  const hideNavbar = ["/login", "/admin"].some((path) =>
    location.pathname.startsWith(path)
  );

  return (
    <>
      <style>{fontStyles}</style>
      {!hideNavbar && <Navbar toggleCart={toggleCart} cartCount={cartCount} />}
      {children}
    </>
  );
}


function App() {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 1000);

    const storedCartItems = localStorage.getItem("cartItems");
    if (storedCartItems) {
      setCartItems(JSON.parse(storedCartItems));
    }
  }, []);

  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const addToCart = (item) => {
    const newCartItems = [...cartItems, item];
    setCartItems(newCartItems);
    localStorage.setItem("cartItems", JSON.stringify(newCartItems));
    setIsCartOpen(true);
  };

  const removeFromCart = (index) => {
    const newCartItems = [...cartItems];
    newCartItems.splice(index, 1);
    setCartItems(newCartItems);
    localStorage.setItem("cartItems", JSON.stringify(newCartItems));
  };

  if (isLoading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#0c3b5e",
        }}
      >
        <style>{fontStyles}</style>
        <div
          style={{
            fontFamily: "Playfair Display, serif",
            fontSize: "3rem",
            color: "#d4af37",
            marginBottom: "20px",
          }}
        >
          Royal-Hôtel
        </div>
        <div
          className="spinner-border"
          style={{ color: "#d4af37", width: "3rem", height: "3rem" }}
          role="status"
        >
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }


  return (
    <Router>
  <Routes>
    <Route
      path="/"
      element={
        <PublicRoute>
          <LoginSignup />
        </PublicRoute>
      }
    />
     <Route
      path="/login"
      element={
        <PublicRoute>
          <LoginSignup />
        </PublicRoute>
      }
    />
    <Route
  path="/home"
  element={
    <PrivateRoute>
      <Layout toggleCart={toggleCart} cartCount={cartItems.length}>
        <HomeSection />
        <RoomsSection addToCart={addToCart} />
        <AboutSection />
        <ContactSection />
        <Footer />
        <CartSidebar
          isOpen={isCartOpen}
          cartItems={cartItems}
          toggleCart={toggleCart}
          removeFromCart={removeFromCart}
        />
      </Layout>
    </PrivateRoute>
  }
/>


    <Route
      path="/admin"
      element={
        <PrivateRoute requiredRole="admin">
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        </PrivateRoute>
      }
    />
    <Route
      path="/admin-reservations"
      element={
        <PrivateRoute requiredRole="admin">
          <AdminLayout>
            <AdminReservations />
          </AdminLayout>
        </PrivateRoute>
      }
    />
    <Route
      path="/admin-clients"
      element={
        <PrivateRoute requiredRole="admin">
          <AdminLayout>
            <AdminClients />
          </AdminLayout>
        </PrivateRoute>
      }
    />
  </Routes>
</Router>

  );
}

export default App;
