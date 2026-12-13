import { useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import AppContext from "../Context/Context";
import { getProductImageSource, handleProductImageError } from "./productImages";

const AdminProducts = () => {
  const { data, isProductsLoading, refreshData } = useContext(AppContext);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <main className="container py-5 mt-5">
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Manage Products</h1>
          <p className="text-secondary mb-0">{data.length} products in the catalog</p>
        </div>
        <Link className="btn btn-primary" to="/admin/add-product">Add Product</Link>
      </div>

      {isProductsLoading && data.length === 0 ? (
        <div className="py-5 text-center" role="status">Loading products…</div>
      ) : data.length === 0 ? (
        <div className="alert alert-info">No products are available yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Availability</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <img src={getProductImageSource(product)} alt="" width="48" height="48" loading="lazy" style={{ objectFit: "cover" }} onError={handleProductImageError} />
                      <span className="fw-semibold">{product.name}</span>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>₹ {product.price}</td>
                  <td>{product.stockQuantity}</td>
                  <td>{product.productAvailable ? "Available" : "Unavailable"}</td>
                  <td className="text-nowrap">
                    <Link className="btn btn-sm btn-outline-secondary me-2" to={`/product/${product.id}`}>View</Link>
                    <Link className="btn btn-sm btn-outline-primary" to={`/product/update/${product.id}`}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default AdminProducts;