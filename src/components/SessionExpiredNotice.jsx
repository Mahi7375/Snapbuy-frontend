import { Alert } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const SessionExpiredNotice = () => {
  const { sessionExpired, clearSessionExpired } = useAuth();
  const location = useLocation();
  if (!sessionExpired) return null;

  return (
    <Alert variant="warning" dismissible onClose={clearSessionExpired} className="session-expired-notice">
      Your session expired. <Link to="/login" state={{ from: location }}>Sign in again</Link> to continue.
    </Alert>
  );
};

export default SessionExpiredNotice;