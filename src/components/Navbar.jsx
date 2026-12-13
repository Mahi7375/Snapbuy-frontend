import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../axios";
import { useAuth } from "../auth/AuthContext";

const Navbar = ({ onSelectCategory }) => {
  const [theme] = useState(() => localStorage.getItem("theme") || "light-theme");
  const [input, setInput] = useState("");
  const [showNoProductsMessage, setShowNoProductsMessage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isNavCollapsed, setIsNavCollapsed] = useState(true);
  const navbarRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setIsNavCollapsed(true);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const closeNavbar = () => setIsNavCollapsed(true);

  const handleSearch = async (event) => {
    event.preventDefault();
    const keyword = input.trim();
    if (!keyword) return;

    setShowNoProductsMessage(false);
    setIsLoading(true);
    closeNavbar();
    try {
      const response = await API.get("/api/product/search", { params: { keyword } });
      if (response.data.length === 0) {
        setShowNoProductsMessage(true);
      } else {
        navigate("/search-results", { state: { searchData: response.data } });
      }
    } catch (error) {
      console.error("Error searching products:", error);
      setShowNoProductsMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    closeNavbar();
    navigate("/", { replace: true });
  };

  const categories = ["Laptop", "Headphone", "Mobile", "Electronics", "Toys", "Fashion"];

  return (
    <nav className="navbar navbar-expand-lg fixed-top bg-white shadow-sm" ref={navbarRef}>
      <div className="container-fluid">
        <Link className="navbar-brand d-flex align-items-center" to="/" onClick={closeNavbar}>
          <img src="/snapbuy-logo.svg" alt="SnapBuy" className="navbar-logo" />
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsNavCollapsed((collapsed) => !collapsed)}
          aria-controls="navbarSupportedContent"
          aria-expanded={!isNavCollapsed}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`${isNavCollapsed ? "collapse" : ""} navbar-collapse`}
          id="navbarSupportedContent"
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 align-items-lg-center">
            {user && user.role === "ADMIN" ? (
              <>
                <li className="nav-item"><Link className="nav-link" to="/admin" onClick={closeNavbar}>Admin Dashboard</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/admin/products" onClick={closeNavbar}>Manage Products</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/admin/add-product" onClick={closeNavbar}>Add Product</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/admin/orders" onClick={closeNavbar}>Manage Orders</Link></li>
              </>
            ) : (
              <>
                <li className="nav-item"><Link className="nav-link" to="/" onClick={closeNavbar}>Home</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/products#products" onClick={closeNavbar}>Products</Link></li>
                <li className="nav-item dropdown">
                  <button className="nav-link dropdown-toggle btn btn-link" type="button" data-bs-toggle="dropdown" aria-expanded="false">Categories</button>
                  <ul className="dropdown-menu">
                    {categories.map((category) => (
                      <li key={category}><button className="dropdown-item" type="button" onClick={() => { onSelectCategory(category); closeNavbar(); navigate("/#products"); }}>{category}</button></li>
                    ))}
                    <li><button className="dropdown-item" type="button" onClick={() => { onSelectCategory(""); closeNavbar(); navigate("/#products"); }}>All products</button></li>
                  </ul>
                </li>
                {user && user.role === "USER" && (
                  <>
                    <li className="nav-item"><Link className="nav-link" to="/cart" onClick={closeNavbar}>Cart</Link></li>
                    <li className="nav-item"><Link className="nav-link" to="/my-orders" onClick={closeNavbar}>My Orders</Link></li>
                  </>
                )}
              </>
            )}
          </ul>

          <div className="navbar-actions d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2">
            <form className="d-flex" role="search" onSubmit={handleSearch}>
              <input
                className="form-control me-2"
                type="search"
                placeholder="Search products"
                aria-label="Search products"
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
              <button className="btn btn-outline-success" type="submit" disabled={isLoading}>
                {isLoading ? "Searching…" : "Search"}
              </button>
            </form>

            {user ? (
              <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2">
                <Link className="navbar-account text-decoration-none" to="/profile" onClick={closeNavbar} title={user.email}>
                  {user.name || user.email || user.role}
                </Link>
                <button className="btn btn-outline-secondary btn-sm" type="button" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link className="btn btn-outline-primary btn-sm" to="/login" onClick={closeNavbar}>Login</Link>
                <Link className="btn btn-primary btn-sm" to="/register" onClick={closeNavbar}>Register</Link>
              </div>
            )}
          </div>
        </div>

        {showNoProductsMessage && (
          <div className="alert alert-warning position-absolute mt-2 navbar-search-alert" role="status">
            No products found matching your search.
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
