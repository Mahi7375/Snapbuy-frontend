import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../auth/AuthContext";

const Register = () => {
  const { user, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to={user.role === "ADMIN" ? "/admin" : "/"} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({ fullName: name, email, password });
      if (result.authenticated) {
        const requestedPath = location.state && location.state.from
          ? location.state.from.pathname
          : "/";
        navigate(requestedPath, {
          replace: true,
          state: location.state && location.state.intent
            ? { resumeIntent: location.state.intent }
            : null,
        });
      } else {
        toast.success("Account created. Sign in to continue.");
        navigate("/login", { replace: true, state: location.state });
      }
    } catch (registerError) {
      const responseData = registerError.response && registerError.response.data;
      setError((responseData && (responseData.message || responseData.error)) || registerError.message || "Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="container login-page py-5">
      <div className="login-card card border-0 shadow-lg mx-auto">
        <div className="card-body p-4 p-md-5">
          <Link to="/" className="login-brand d-flex justify-content-center mb-4" aria-label="SnapBuy home">
            <img src="/snapbuy-logo.svg" alt="SnapBuy" />
          </Link>
          <div className="text-center mb-4">
            <p className="login-eyebrow mb-2">JOIN SNAPBUY</p>
            <h1 className="h3 mb-2">Create your account</h1>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="register-name">Name</label>
              <input id="register-name" className="form-control" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength="120" required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="register-email">Email address</label>
              <input id="register-email" className="form-control" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength="254" required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="register-password">Password</label>
              <div className="input-group">
                <input id="register-password" className="form-control" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" maxLength="72" required />
                <button className="btn btn-outline-secondary" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="register-confirm-password">Confirm password</label>
              <input id="register-confirm-password" className="form-control" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            </div>
            {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
            <button className="btn btn-primary w-100" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />Creating account…</> : "Create Account"}
            </button>
          </form>
          <p className="text-center mt-4 mb-0">Already registered? <Link to="/login" state={location.state}>Sign in</Link></p>
        </div>
      </div>
    </main>
  );
};

export default Register;