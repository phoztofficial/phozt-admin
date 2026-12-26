import { useState ,useEffect } from 'react';
import { Mail } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { adminForgotPassword,clearError  } from '../../redux/adminSlice';

const AdminForgotPassword = () => {
  const [email, setEmail] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.admin);

    useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      dispatch(clearError());
    }, 5000);

    return () => clearTimeout(timer);
  }, [error, dispatch]);

  const submitHandler = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    try {
      await dispatch(adminForgotPassword({ email: cleanEmail })).unwrap();
      localStorage.setItem('adminEmail', cleanEmail);
      navigate('/admin-otp');
    } catch (err) {
      console.error('Forgot password failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-4 md:p-8">
        {/* Header */}
        <h2 className="text-2xl font-bold text-gray-800 text-center">
          Forgot Password
        </h2>
        <p className="text-sm text-gray-600 text-center mt-2">
          Enter your admin email to receive an OTP
        </p>

        {/* Error */}
        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-700 rounded text-sm text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={submitHandler} className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Admin Email
          </label>

          <div className="relative mb-6">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="email"
              placeholder="admin@example.com"
              value={email}
              // onChange={(e) => setEmail(e.target.value)}
              onChange={(e) => {setEmail(e.target.value);if (error) dispatch(clearError());}}
              disabled={loading}
              required
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>

        {/* Back to login */}
        <p
          className="text-sm text-blue-600 text-center mt-6 cursor-pointer hover:underline"
          onClick={() => navigate('/admin-login')}
        >
          Back to Login
        </p>
      </div>
    </div>
  );
};

export default AdminForgotPassword;
