import { useAuth } from "../auth/AuthContext";
import { useParams } from "react-router-dom";
import Order from "./Order";

const MyOrders = () => {
  const { user } = useAuth();
  const { orderId } = useParams();
  return <Order customerEmail={user.email} orderId={orderId} title={orderId ? "Order Details" : "My Orders"} />;
};

export default MyOrders;
