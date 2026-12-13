import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="container py-5 mt-5">
      <div className="mx-auto" style={{ maxWidth: "42rem" }}>
        <h1 className="h2 mb-4">Account</h1>
        <dl className="row">
          <dt className="col-sm-3">Name</dt>
          <dd className="col-sm-9">{user.name || "Not provided"}</dd>
          <dt className="col-sm-3">Email</dt>
          <dd className="col-sm-9">{user.email || "Not provided"}</dd>
          <dt className="col-sm-3">Role</dt>
          <dd className="col-sm-9">{user.role}</dd>
        </dl>
        <div className="d-flex gap-2">
          {user.role === "USER" && <Link className="btn btn-outline-primary" to="/my-orders">My Orders</Link>}
          <button className="btn btn-outline-secondary" type="button" onClick={() => { logout(); navigate("/", { replace: true }); }}>Log out</button>
        </div>
      </div>
    </main>
  );
};

export default Profile;