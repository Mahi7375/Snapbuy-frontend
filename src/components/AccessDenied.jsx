import { Link } from "react-router-dom";

const AccessDenied = () => (
  <main className="container py-5 mt-5">
    <div className="alert alert-danger mx-auto" style={{ maxWidth: "36rem" }} role="alert">
      <h1 className="h4">Access denied</h1>
      <p>Your account does not have permission to view this page.</p>
      <Link className="btn btn-outline-danger" to="/">Return to shopping</Link>
    </div>
  </main>
);

export default AccessDenied;