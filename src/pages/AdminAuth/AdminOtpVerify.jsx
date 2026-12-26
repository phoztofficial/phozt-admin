import { useState,useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { adminVerifyOtp } from '../../redux/adminSlice';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const AdminOtpVerify = () => {
  const [otp, setOtp] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.admin);
  useEffect(() => {
  const email = localStorage.getItem('adminEmail');
  if (!email) {
    navigate('/admin-forgot-password');
  }
}, [navigate]);


  const submitHandler = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      return alert('Please enter a valid 6-digit OTP');
    }

   try {
  await dispatch(adminVerifyOtp({ otp })).unwrap();

  // 🔐 Allow reset password only after OTP
  localStorage.setItem('adminResetAllowed', 'true');

  navigate('/admin-reset-password');
} catch (err) {
  console.error('OTP verification failed', err);
}

  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white w-full max-w-md p-4 md:p-8 rounded-lg shadow-md">
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="bg-blue-100 p-3 rounded-full">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
          </div>
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
          Verify OTP
        </h2>
        <p className="text-center text-gray-600 mb-6">
          Enter the 6-digit OTP sent to your email
        </p>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={submitHandler}>
          {/* OTP Input */}
          <input
            type="text"
            maxLength="6"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            className="w-full text-center tracking-widest text-xl px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-6"
            required
          />

          {/* Verify Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        {/* Info */}
        <p className="text-xs text-gray-500 text-center mt-6">
          OTP is valid for 5 minutes. Please do not share it with anyone.
        </p>
      </div>
    </div>
  );
};

export default AdminOtpVerify;
