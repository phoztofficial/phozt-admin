import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const ProtectedVendorRoute = ({ children }) => {
  const { token } = useSelector((state) => state.vendor);
  if (!token) {
    return <Navigate to="/vendor-login" replace />;
  }

  return children;
};

export default ProtectedVendorRoute;
