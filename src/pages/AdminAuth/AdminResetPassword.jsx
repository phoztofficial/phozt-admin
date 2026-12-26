// import { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { adminResetPassword } from '../../redux/adminSlice';
// import { useNavigate } from 'react-router-dom';

// const AdminResetPassword = () => {
//   const [newPassword, setNewPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');

//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { loading, error } = useSelector((state) => state.admin);

//   const submitHandler = async (e) => {
//     e.preventDefault();

//     if (newPassword !== confirmPassword) {
//       return alert('Passwords do not match');
//     }

//     try {
//       await dispatch(
//         adminResetPassword({ newPassword, confirmPassword }),
//       ).unwrap();

//       localStorage.removeItem('adminEmail');
//       navigate('/admin-login');
//     } catch (err) {
//       console.error('Reset password failed:', err);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
//       <div className="bg-white p-4 md:p-8 rounded-lg shadow-md w-full max-w-md">
//         <h2 className="text-2xl font-bold text-center mb-4">
//           Set New Password
//         </h2>

//         {error && (
//           <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-center">
//             {error}
//           </div>
//         )}

//         <form onSubmit={submitHandler}>
//           <input
//             type="password"
//             placeholder="New Password"
//             value={newPassword}
//             onChange={(e) => setNewPassword(e.target.value)}
//             className="w-full mb-4 px-4 py-3 border rounded"
//             required
//           />

//           <input
//             type="password"
//             placeholder="Confirm Password"
//             value={confirmPassword}
//             onChange={(e) => setConfirmPassword(e.target.value)}
//             className="w-full mb-6 px-4 py-3 border rounded"
//             required
//           />

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-blue-600 text-white py-3 rounded font-semibold disabled:opacity-50"
//           >
//             {loading ? 'Updating...' : 'Update Password'}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AdminResetPassword;


import { useState,useEffect  } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { adminResetPassword } from '../../redux/adminSlice';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const AdminResetPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.admin);
  useEffect(() => {
  const isAllowed = localStorage.getItem('adminResetAllowed');

  if (!isAllowed) {
    navigate('/admin-login');
  }
}, [navigate]);


  const submitHandler = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      return alert('Passwords do not match');
    }

    try {
      await dispatch(
        adminResetPassword({ newPassword, confirmPassword })
      ).unwrap();

      localStorage.removeItem('adminEmail');
      localStorage.removeItem('adminResetAllowed');
      navigate('/admin-login');
    } catch (err) {
      console.error('Reset password failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-4 md:p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-4">
          Set New Password
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={submitHandler}>
          {/* New Password */}
          <div className="relative mb-4">
            <input
              type={showNewPassword ? 'text' : 'password'}
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 border rounded pr-12"
              required
            />
            <span
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
            >
              {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </span>
          </div>

          {/* Confirm Password */}
          <div className="relative mb-6">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 border rounded pr-12"
              required
            />
            <span
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
            >
              {showConfirmPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded font-semibold disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminResetPassword;
