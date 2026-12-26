import React, { useState, useEffect } from 'react';
import { Search, Star, MapPin, Phone, Mail, Calendar, Edit2, Check, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import Sidebar from '../../components/Sidebar';
import VendorOverview from '../../pages/Vendors/VendorOverview';
import PortfolioSection from '../../pages/Vendors/PortfolioSection';
import { 
  apiGetVendorLeadsByAdmin, 
  apiGetVendorProfileByAdmin,
  apiAdminUpdateVendor
} from '../../service/api';

const CategoryPortfolio = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Get vendor data from navigation state
  const { vendor } = location.state || {};

  const [selectedCity, setSelectedCity] = useState(vendor?.city || 'Bengaluru');
  const [activeTab, setActiveTab] = useState('Overview');
  const [leads, setLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [isEditingRating, setIsEditingRating] = useState(false);
  const [tempRating, setTempRating] = useState('');
  const [updatingRating, setUpdatingRating] = useState(false);
  const [vendorData, setVendorData] = useState(vendor);
  const [loadingVendor, setLoadingVendor] = useState(false);
  
  const [leadsSummary, setLeadsSummary] = useState({
    total: 0,
    assigned: 0,
    returned: 0,
    completed: 0,
    new: 0
  });

  const tabs = ['Overview', 'Portfolio', 'Leads'];
  const cities = ['Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Hyderabad'];

  // Fetch latest vendor data on component mount
  useEffect(() => {
    if (vendor?._id) {
      fetchLatestVendorData();
    }
  }, [vendor?._id]);

  const fetchLatestVendorData = async () => {
    setLoadingVendor(true);
    try {
      const response = await apiGetVendorProfileByAdmin(vendor._id);
      console.log('Fetched vendor data:', response.data);
      setVendorData(response.data.vendor || response.data);
    } catch (error) {
      console.error('Error fetching vendor data:', error);
    } finally {
      setLoadingVendor(false);
    }
  };

  // Fetch leads when switching to Leads tab
  useEffect(() => {
    if (activeTab === 'Leads' && vendorData?._id) {
      fetchVendorLeads();
    }
  }, [activeTab, vendorData?._id]);

  const fetchVendorLeads = async () => {
    if (!vendorData?._id) return;
    
    setLoadingLeads(true);
    try {
      const response = await apiGetVendorLeadsByAdmin(vendorData._id);
      const leadsData = response.data.leads || [];
      
      setLeads(leadsData);
      
      // Calculate summary
      const summary = {
        total: leadsData.length,
        assigned: leadsData.filter(lead => lead.status === 'assigned').length,
        returned: leadsData.filter(lead => lead.status === 'returned').length,
        completed: leadsData.filter(lead => lead.status === 'completed').length,
        new: leadsData.filter(lead => lead.status === 'new').length
      };
      setLeadsSummary(summary);
      
    } catch (error) {
      console.error('Error fetching vendor leads:', error);
    } finally {
      setLoadingLeads(false);
    }
  };

  // Handle rating update
  const handleRatingUpdate = async () => {
    const ratingValue = parseFloat(tempRating);
    
    if (isNaN(ratingValue) || ratingValue < 0 || ratingValue > 5) {
      alert('Please enter a valid rating between 0 and 5');
      return;
    }

    setUpdatingRating(true);
    try {
      // Send as JSON object (not FormData)
      const response = await apiAdminUpdateVendor(vendorData._id, {
        rating: ratingValue
      });
      
      console.log('Update response:', response.data);

      if (response.status === 200) {
        // Update local vendor data with new rating
        setVendorData(prev => ({
          ...prev,
          rating: ratingValue
        }));
        setIsEditingRating(false);
      }
      
    } catch (error) {
      console.error('Error updating rating:', error);
      alert(error?.response?.data?.message || 'Failed to update rating');
    } finally {
      setUpdatingRating(false);
    }
  };

  const startEditingRating = () => {
    setTempRating(vendorData?.rating?.toString() || '');
    setIsEditingRating(true);
  };

  const cancelEditingRating = () => {
    setIsEditingRating(false);
    setTempRating('');
  };

  const vendorInfo = {
    name: vendorData?.businessName || 'N/A',
    status: vendorData?.status || 'Active',
    city: vendorData?.city || 'N/A',
    rating: vendorData?.rating || 0,
    address: vendorData?.address || 'N/A',
    email: vendorData?.email || 'N/A',
  };

  React.useEffect(() => {
    if (!vendor) {
      console.warn('No vendor data found, redirecting back');
    }
  }, [vendor, navigate]);

  const getStatusBadgeColor = (status) => {
    switch(status) {
      case 'assigned': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'returned': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'new': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getLeadTypeBadge = (leadType) => {
    return leadType === 'public' 
      ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
      : 'bg-orange-100 text-orange-800 border-orange-200';
  };

  // Show loading state while fetching vendor data
  if (loadingVendor) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#8A3FFC]"></div>
            <p className="mt-2 text-gray-500">Loading vendor data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center border border-gray-300 rounded px-3 py-2 flex-1 max-w-2xl">
              <Search size={18} className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search anything here..."
                className="text-sm w-full outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-gray-900 font-medium">Admin</span>
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold">
                A
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-3 md:p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6">
              PERSONAL OR STUDIO INFORMATION
            </h1>

            <div className="bg-white rounded-lg border border-gray-200">
              {/* Vendor Info */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-xl font-semibold text-gray-700">
                        {vendorInfo.name}
                      </h2>
                      <span
                        className={`px-3 py-1 border text-sm ${
                          vendorData?.status === 'active'
                            ? 'bg-green-100 border-green-300 text-green-700'
                            : 'bg-yellow-100 border-yellow-300 text-yellow-700'
                        }`}
                      >
                        {vendorInfo.status.charAt(0).toUpperCase() +
                          vendorInfo.status.slice(1)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <Star
                        size={16}
                        className="text-yellow-400 fill-yellow-400"
                      />
                      {isEditingRating ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={tempRating}
                            onChange={(e) => setTempRating(e.target.value)}
                            step="0.1"
                            min="0"
                            max="5"
                            className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-[#8A3FFC]"
                            autoFocus
                            disabled={updatingRating}
                          />
                          <button
                            onClick={handleRatingUpdate}
                            disabled={updatingRating}
                            className="p-1 text-green-600 hover:bg-green-50 rounded disabled:opacity-50"
                            title="Save"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            onClick={cancelEditingRating}
                            disabled={updatingRating}
                            className="p-1 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                            title="Cancel"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-600">
                            {vendorInfo.rating ? vendorInfo.rating.toFixed(1) : '0.0'}
                          </span>
                          <button
                            onClick={startEditingRating}
                            className="p-1 text-gray-400 hover:text-[#8A3FFC] hover:bg-purple-50 rounded"
                            title="Edit rating"
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="text-gray-500 mt-0.5" />
                      <p className="text-sm text-gray-600">{vendorInfo.city}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200">
                <div className="flex gap-1 px-6">
                  {tabs.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-3 text-sm font-medium border-b-2 ${
                        activeTab === tab
                          ? 'border-[#8A3FFC] text-[#8A3FFC]'
                          : 'border-transparent text-black hover:text-[#8A3FFC]'
                      }`}
                    >
                      {tab}
                      {tab === 'Leads' && leadsSummary.total > 0 && (
                        <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 rounded-full">
                          {leadsSummary.total}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'Overview' && <VendorOverview vendor={vendorData} />}

                {activeTab === 'Portfolio' && (
                  <PortfolioSection vendor={vendorData} />
                )}

                {activeTab === 'Leads' && (
                  <div>
                    {/* Leads Summary Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-500">Total Leads</p>
                        <p className="text-2xl font-semibold">{leadsSummary.total}</p>
                      </div>
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-600">Assigned</p>
                        <p className="text-2xl font-semibold text-blue-700">{leadsSummary.assigned}</p>
                      </div>
                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-600">Returned</p>
                        <p className="text-2xl font-semibold text-yellow-700">{leadsSummary.returned}</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <p className="text-sm text-green-600">Completed</p>
                        <p className="text-2xl font-semibold text-green-700">{leadsSummary.completed}</p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                        <p className="text-sm text-purple-600">New</p>
                        <p className="text-2xl font-semibold text-purple-700">{leadsSummary.new}</p>
                      </div>
                    </div>

                    {/* Leads Table */}
                    {loadingLeads ? (
                      <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#8A3FFC]"></div>
                        <p className="mt-2 text-gray-500">Loading leads...</p>
                      </div>
                    ) : leads.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="min-w-full whitespace-nowrap divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Lead Info
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Contact
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Type
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Created
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {leads.map((lead) => (
                              <tr key={lead._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {lead.name || lead.customerName || 'N/A'}
                                  </div>
                                  {lead.eventBudget && (
                                    <div className="text-sm text-gray-500">
                                      Budget: ₹{lead.eventBudget}
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center text-sm text-gray-500">
                                    <Phone size={14} className="mr-1" />
                                    {lead.contact || lead.mobile || 'N/A'}
                                  </div>
                                  {lead.email && (
                                    <div className="flex items-center text-sm text-gray-500 mt-1">
                                      <Mail size={14} className="mr-1" />
                                      {lead.email}
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getLeadTypeBadge(lead.leadType)}`}>
                                    {lead.leadType === 'public' ? 'Public' : 'Admin'}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusBadgeColor(lead.status)}`}>
                                    {lead.status?.charAt(0).toUpperCase() + lead.status?.slice(1) || 'N/A'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                  <div className="flex items-center">
                                    <Calendar size={14} className="mr-1" />
                                    {new Date(lead.createdAt).toLocaleDateString()}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <p className="text-gray-500">No leads assigned to this vendor yet</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPortfolio;