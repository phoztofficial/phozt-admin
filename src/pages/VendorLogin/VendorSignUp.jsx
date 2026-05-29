import React, { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerVendor, sendVendorOtp } from '../../redux/vendorSlice';
import { apiGetAllCities } from '../../service/api';

const VendorSignUp = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error } = useSelector((s) => s.vendor);

  const [formData, setFormData] = useState({
    businessName: '',
    city: '',
    vendorType: '',
    mobileNumber: '',
    emailAddress: '',
    password: '',
  });

  const [isCityOpen, setIsCityOpen] = useState(false);
  const [isVendorTypeOpen, setIsVendorTypeOpen] = useState(false);
  const [cities, setCities] = useState([]);

  const vendorTypes = ['Photography', 'Decoration', 'Makeup', 'Catering'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCitySelect = (city) => {
    setFormData((prev) => ({ ...prev, city }));
    setIsCityOpen(false);
  };

  const handleVendorTypeSelect = (type) => {
    setFormData((prev) => ({ ...prev, vendorType: type }));
    setIsVendorTypeOpen(false);
  };

  const validateForm = () => {
    if (!formData.businessName.trim()) {
      alert('Business name is required');
      return false;
    }
    if (!formData.city) {
      alert('Please select your city');
      return false;
    }
    if (!formData.vendorType) {
      alert('Please select vendor type');
      return false;
    }
    if (!formData.mobileNumber.trim()) {
      alert('Mobile number is required');
      return false;
    }
    if (!formData.mobileNumber.match(/^\d{10}$/)) {
      alert('Please enter a valid 10-digit mobile number');
      return false;
    }
    if (!formData.emailAddress.trim()) {
      alert('Email address is required');
      return false;
    }
    if (!formData.emailAddress.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      alert('Please enter a valid email address');
      return false;
    }
    if (!formData.password) {
      alert('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const dataToSend = {
      businessName: formData.businessName,
      city: formData.city,
      vendorType: formData.vendorType,
      mobile: formData.mobileNumber,
      email: formData.emailAddress,
      password: formData.password,
    };

    dispatch(registerVendor(dataToSend)).then((res) => {
      if (res?.meta?.requestStatus === 'fulfilled') {
        alert('Registration successful! Please verify your email.');
        dispatch(sendVendorOtp(formData.emailAddress));
        navigate('/vendor-verify', { state: { email: formData.emailAddress } });
      } else if (res?.payload?.message) {
        alert(res.payload.message);
      }
    });
  };

  const handleSignInClick = () => {
    navigate('/vendor-login');
  };

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await apiGetAllCities();
        setCities(res?.data?.data || []);
      } catch (err) {
        console.error('Failed to fetch cities', err);
        alert('Failed to load cities. Please refresh the page.');
      }
    };

    fetchCities();
  }, []);

  // Show error from Redux state
  useEffect(() => {
    if (error) {
      alert(error);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-[700px]">
          {/* Left Side */}
          <div className="bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center p-8">
            <div className="w-full h-full bg-white/30 rounded-lg"></div>
          </div>

          {/* Right Form */}
          <div className="flex items-center justify-center p-8 md:p-12">
            <div className="w-full max-w-md">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 text-center">
                Grow Your Business with Phozt
              </h1>

              <p className="text-gray-600 text-center mb-8">
                Sign up to access your dashboard
              </p>

              {error && (
                <p className="text-red-500 text-center mb-4">{error}</p>
              )}

              <div className="space-y-5">
                {/* Business Name */}
                <input
                  type="text"
                  name="businessName"
                  placeholder="Business Name*"
                  value={formData.businessName}
                  onChange={handleInputChange}
                  className="w-full px-0 py-2.5 border-b border-gray-300 focus:border-gray-800"
                />

                {/* City Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCityOpen(!isCityOpen);
                      setIsVendorTypeOpen(false);
                    }}
                    className="w-full py-2.5 border-b border-gray-300 text-left flex items-center justify-between"
                  >
                    <span
                      className={
                        formData.city ? 'text-gray-700' : 'text-gray-500'
                      }
                    >
                      {formData.city || 'Select Your City*'}
                    </span>
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  </button>

                  {isCityOpen && (
                    <div className="absolute w-full bg-white border border-gray-300 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto z-10">
                      {cities.length > 0 ? (
                        cities.map((city) => (
                          <button
                            key={city._id}
                            type="button"
                            onClick={() => handleCitySelect(city.cityName)}
                            className="w-full px-4 py-2 text-left hover:bg-gray-100"
                          >
                            {city.cityName}
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-gray-500">No cities available</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Vendor Type Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsVendorTypeOpen(!isVendorTypeOpen);
                      setIsCityOpen(false);
                    }}
                    className="w-full py-2.5 border-b border-gray-300 text-left flex items-center justify-between"
                  >
                    <span
                      className={
                        formData.vendorType ? 'text-gray-700' : 'text-gray-500'
                      }
                    >
                      {formData.vendorType || 'Select Vendor Type*'}
                    </span>
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  </button>

                  {isVendorTypeOpen && (
                    <div className="absolute w-full bg-white border border-gray-300 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto z-10">
                      {vendorTypes.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => handleVendorTypeSelect(type)}
                          className="w-full px-4 py-2 text-left hover:bg-gray-100"
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile Number */}
                <input
                  type="tel"
                  name="mobileNumber"
                  placeholder="Mobile Number*"
                  value={formData.mobileNumber}
                  onChange={handleInputChange}
                  className="w-full px-0 py-2.5 border-b border-gray-300 focus:border-gray-800"
                />

                {/* Email */}
                <input
                  type="email"
                  name="emailAddress"
                  placeholder="Email Address*"
                  value={formData.emailAddress}
                  onChange={handleInputChange}
                  className="w-full px-0 py-2.5 border-b border-gray-300 focus:border-gray-800"
                />

                {/* Password */}
                <input
                  type="password"
                  name="password"
                  placeholder="Enter Password*"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-0 py-2.5 border-b border-gray-300 focus:border-gray-800"
                />

                {/* Button */}
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full bg-gray-800 text-white font-semibold py-3.5 rounded-lg hover:bg-gray-700 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Continue'}
                </button>

                {/* Sign In */}
                <p className="text-center text-gray-600 mt-4">
                  Already a Vendor?{' '}
                  <button onClick={handleSignInClick} className="text-blue-600 hover:underline">
                    Sign in
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorSignUp;