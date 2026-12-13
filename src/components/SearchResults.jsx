import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getProductImageSource, handleProductImageError } from "./productImages";
import AppContext from "../Context/Context";
import { useAuth } from "../auth/AuthContext";

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useContext(AppContext);
  const { user, requireAuth } = useAuth();
  const [searchData, setSearchData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if search data is available in location state
    if (location.state && location.state.searchData) {
      setSearchData(location.state.searchData);
      setLoading(false);
    } else {
      // If no search data is found, redirect to home
      navigate("/");
    }
  }, [location, navigate]);

 

  const handleViewProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleAddToCart = (product) => {
    if (!user) {
      requireAuth({
        destination: `/product/${product.id}`,
        intent: { type: "add-to-cart", productId: product.id },
      });
      return;
    }
    addToCart(product);
    toast.success("Product added to cart");
  };

  if (loading) {
    return (
      <div className="container mt-5 pt-5 d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5 pt-5">
      <h2 className="mb-4">Search Results</h2>
      
      {searchData.length === 0 ? (
        <div className="alert alert-info">
          <i className="bi bi-info-circle-fill me-2"></i>
          No products found matching your search criteria.
        </div>
      ) : (
        <>
          <p className="text-muted mb-4">{searchData.length} product(s) found</p>
          
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
            {searchData.map((product) => (
              <div key={product.id} className="col">
                <div className="card h-100 shadow-sm">
                <img
                  src={getProductImageSource(product)}
                  alt={product.name}
                  className="card-img-top p-3"
                  style={{ height: "200px", objectFit: "contain", cursor: "pointer" }}
                  width="400"
                  height="400"
                  loading="lazy"
                  onError={handleProductImageError}
                  onClick={() => handleViewProduct(product.id)}
                />


                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{product.name}</h5>
                    <p className="card-text text-muted mb-1">{product.brand}</p>
                    <div className="mb-2">
                      <span className="badge bg-secondary">{product.category}</span>
                    </div>
                    <p className="card-text small">
                      {product.description.length > 100
                        ? product.description.substring(0, 100) + "..."
                        : product.description}
                    </p>
                    <h5 className="card-text text-primary mt-auto mb-3">₹{product.price.toLocaleString('en-IN')}</h5>
                    <div className="d-flex justify-content-between mt-auto">
                      <button 
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => handleViewProduct(product.id)}
                      >
                        View Details
                      </button>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.productAvailable || product.stockQuantity <= 0}
                      >
                        {product.productAvailable && product.stockQuantity > 0
                          ? "Add to Cart"
                          : "Out of Stock"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SearchResults;