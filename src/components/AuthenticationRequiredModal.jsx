import { Link } from "react-router-dom";
import { Modal, Button } from "react-bootstrap";
import { useAuth } from "../auth/AuthContext";

const AuthenticationRequiredModal = () => {
  const { authPrompt, dismissAuthPrompt } = useAuth();
  const destination = authPrompt ? authPrompt.destination : "/cart";
  const intent = authPrompt ? authPrompt.intent : null;
  const navigationState = {
    from: { pathname: destination },
    intent,
  };

  return (
    <Modal show={Boolean(authPrompt)} onHide={dismissAuthPrompt} centered>
      <Modal.Header closeButton>
        <Modal.Title>Sign in to continue</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="mb-0">Sign in or create an account to continue with this shopping action.</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={dismissAuthPrompt}>Continue Shopping</Button>
        <Button as={Link} to="/register" state={navigationState} onClick={dismissAuthPrompt} variant="outline-primary">Create Account</Button>
        <Button as={Link} to="/login" state={navigationState} onClick={dismissAuthPrompt} variant="primary">Login</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AuthenticationRequiredModal;