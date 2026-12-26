import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import VendorSidebar from '../../components/VendorLogin/VendorSidebar';
import VendorHeader from '../../components/VendorLogin/VendorHeader';
import eye from '../../assets/Icons/vendor-eye.png';
import rating from '../../assets/Icons/vendor-rating.png';
import enq from '../../assets/Icons/vendor-enq.png';
import upld from '../../assets/Icons/vendor-upld.png';
import {
  apiGetVendorLeads,
  apiReturnLead,
  apiGetVendorPortfolio,
  apiGetVendorProfile,
  apiGetVendorViewCount, // Add this import
} from '../../service/api';
import { toast } from 'react-toastify';

const VendorDashboard = () => {
  // ===== STATES =====
  const [leads, setLeads] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [viewCount, setViewCount] = useState(0); // Add view count state
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const leadsPerPage = 10;

  // ===== MODAL STATE =====
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState(null);

  // ===== FETCH LEADS, PORTFOLIO, PROFILE & VIEW COUNT =====
  useEffect(() => {
    fetchVendorData();
  }, []);

  const fetchVendorData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel for better performance
      const [leadsRes, portfolioRes, profileRes] = await Promise.all([
        apiGetVendorLeads(),
        apiGetVendorPortfolio(),
        apiGetVendorProfile()
      ]);

      setLeads(leadsRes?.data?.leads || []);
      setPortfolio(portfolioRes?.data?.portfolio || null);
      
      const profile = profileRes?.data?.vendor || profileRes?.data || null;
      setVendorProfile(profile);
      
      // Fetch view count if vendor ID is available
      if (profile?._id) {
        try {
          const viewCountRes = await apiGetVendorViewCount(profile._id);
          if (viewCountRes.data.success) {
            setViewCount(viewCountRes.data.viewCount);
          }
        } catch (viewErr) {
          console.error('Error fetching view count:', viewErr);
        }
      }
      
    } catch (err) {
      toast.error('Failed to fetch vendor data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== AVAILABLE LEADS =====
  const availableLeads = leads.filter((l) => l.status !== 'returned');

  const filteredLeads = availableLeads.filter((lead) =>
    lead.name?.toLowerCase().includes(search.toLowerCase()),
  );

  // ===== PAGINATION =====
  const indexOfLastLead = currentPage * leadsPerPage;
  const indexOfFirstLead = indexOfLastLead - leadsPerPage;
  const currentLeads = filteredLeads.slice(indexOfFirstLead, indexOfLastLead);
  const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);

  // ===== RETURN FLOW =====
  const openConfirmModal = (leadId) => {
    setSelectedLeadId(leadId);
    setShowConfirm(true);
  };

  const closeConfirmModal = () => {
    setSelectedLeadId(null);
    setShowConfirm(false);
  };

  const confirmReturnLead = async () => {
    try {
      await apiReturnLead(selectedLeadId);
      toast.success('Lead returned successfully');
      setLeads((prev) => prev.filter((lead) => lead._id !== selectedLeadId));
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Return failed');
    } finally {
      closeConfirmModal();
    }
  };

  // Calculate total images uploaded
  const totalImagesUploaded =
    portfolio?.sections?.reduce(
      (total, section) => total + (section.images?.length || 0),
      0,
    ) || 0;

  // ===== STATS =====
  const stats = [
    { icon: eye, value: viewCount, label: 'TOTAL PROFILE VIEW' }, // Changed from '1247' to viewCount
    { icon: enq, value: leads.length, label: 'INQUIRIES' },
    { 
      icon: rating, 
      value: vendorProfile?.rating ? vendorProfile.rating.toFixed(1) : '0.0', 
      label: 'AVERAGE RATING' 
    },
    { icon: upld, value: totalImagesUploaded, label: 'TOTAL IMAGES UPLOADED' },
  ];

  // Pagination controls
  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <VendorSidebar />

      <div className="flex-1 ml-64 overflow-auto">
        <VendorHeader />

        <div className="p-8">
          {/* HEADER */}
          <div className="flex justify-between border border-black p-3 mb-4">
            <h2 className="text-[25px] font-semibold">AVAILABLE LEADS</h2>
            <div className="flex gap-4 items-center">
              <span className="text-[25px]">{filteredLeads.length} LEADS</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name"
                className="border border-black px-3 py-1 text-sm"
              />
            </div>
          </div>

          {/* STATS */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {stats.map((s, i) => (
              <div
                key={i}
                className="border p-6 text-center bg-white rounded-lg shadow hover:shadow-md transition-all"
              >
                <img src={resolveImageUrl(s.icon)} alt={s.label} className="w-8 h-8 mx-auto mb-2" />
                <div className="text-3xl font-bold">{s.value}</div>
                <div className="text-xs text-gray-600">{s.label}</div>
              </div>
            ))}
          </div>

          {/* TABLE */}
          <div className="bg-white border border-black">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Contact</th>
                  <th className="p-3 text-left">Service</th>
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Amount</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                        <span className="ml-2">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : currentLeads.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-gray-500">
                      No leads available
                    </td>
                  </tr>
                ) : (
                  currentLeads.map((lead) => (
                    <tr key={lead._id} className="border-t hover:bg-gray-50">
                      <td className="p-3">{lead.name || lead.customerName || 'N/A'}</td>
                      <td className="p-3">{lead.contact || lead.mobile || '—'}</td>
                      <td className="p-3">{lead.serviceName || 'Manual'}</td>
                      <td className="p-3">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-3">₹ {lead.eventBudget || '—'}</td>
                      <td className="p-3">
                        <button
                          onClick={() => openConfirmModal(lead._id)}
                          className="border border-red-600 text-red-600 px-4 py-1 hover:bg-red-50 transition-colors"
                        >
                          Return Lead
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {filteredLeads.length > leadsPerPage && (
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={goToPrevPage}
                disabled={currentPage === 1}
                className={`flex items-center gap-1 px-3 py-1 border ${
                  currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                }`}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className={`flex items-center gap-1 px-3 py-1 border ${
                  currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                }`}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* CONFIRM MODAL */}
          {showConfirm && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white p-6 w-[400px] border rounded-lg shadow-lg">
                <h3 className="text-lg font-semibold mb-3">Confirm Return</h3>
                <p className="text-sm text-gray-600 mb-6">
                  This lead will be permanently returned. Are you sure?
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={closeConfirmModal}
                    className="px-4 py-1 border border-gray-300 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmReturnLead}
                    className="px-4 py-1 bg-red-600 text-white hover:bg-red-700"
                  >
                    Yes, Return
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;