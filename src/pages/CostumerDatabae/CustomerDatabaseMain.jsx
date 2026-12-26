import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect, useCallback } from 'react';
import { Trash2, Search, X, Plus } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import totalLeads from '../../assets/Icons/totalLeads.png';
import CustomerNotification from './../../components/CostumerDatabae/CustomerNotification';

import {
  apiGetVendorsByService,
  apiGetAllCustomers,
  apiDeleteCustomer,
} from '../../service/api';
import { toast } from 'react-toastify';

const formatBudget = (budget) => {
  if (!budget) return '-';
  if (budget.includes('+')) {
    const value = Number(budget.replace('+', ''));
    return `₹ ${value / 1000}k+`;
  }
  if (budget.includes('-')) {
    const [min, max] = budget.split('-').map(Number);
    return `₹ ${min / 1000}k – ${max / 1000}k`;
  }
  const num = Number(budget);
  return `₹ ${num / 1000}k`;
};

const LeadsTable = ({
  leads,
  selectedLeads,
  setSelectedLeads,
  currentPage,
  leadsPerPage,
  handleDelete,
}) => {
  const startIdx = (currentPage - 1) * leadsPerPage;
  const paginatedLeads = leads.slice(startIdx, startIdx + leadsPerPage);
  const navigate = useNavigate();

  const handleSelectLead = (id) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter((leadId) => leadId !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedLeads.length === paginatedLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(paginatedLeads.map((lead) => lead._id));
    }
  };

  return (
    <div className="bg-white border border-black shadow-sm flex flex-col h-[500px]">
      <div className="overflow-auto flex-1">
        <table className="w-full text-sm min-w-max">
          <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3">
                <input
                  type="checkbox"
                  checked={
                    selectedLeads.length === paginatedLeads.length &&
                    paginatedLeads.length > 0
                  }
                  onChange={handleSelectAll}
                />
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Customer Name
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Mobile Number
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Email
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Address
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Budget
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Request Service
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Date
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Status
              </th>
              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Lead Type
              </th>

              <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
                Delete
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedLeads.map((lead) => (
              <tr
                key={lead._id}
                className="border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="px-6 py-3">
                  <input
                    type="checkbox"
                    checked={selectedLeads.includes(lead._id)}
                    onChange={() => handleSelectLead(lead._id)}
                  />
                </td>
                <td className="px-6 py-3 text-black font-normal text-[18px] whitespace-nowrap">
                  {lead.name}
                </td>
                <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
                  {lead.contact}
                </td>
                <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
                  {lead.email}
                </td>
                <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
                  {lead.address}
                </td>
                <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
                  {formatBudget(lead.eventBudget)}
                </td>
                <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
                  {lead.serviceName || '-'}
                </td>
                <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
                  {lead.eventDate
                    ? new Date(lead.eventDate).toLocaleDateString()
                    : new Date(lead.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-3 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      lead.status === 'assigned'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {lead.status === 'assigned' ? 'Assigned' : 'New Lead'}
                  </span>
                </td>
                {/* <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  Customer
                </span> */}

                <td className="px-6 py-3 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      lead.leadType === 'admin'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {lead.leadType || '-'}
                  </span>
                </td>

                <td className="px-6 py-3 whitespace-nowrap">
                  <button
                    className="text-gray-600 hover:text-red-600"
                    onClick={() => handleDelete(lead)}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {paginatedLeads.length === 0 && (
              <tr>
                <td colSpan={12} className="text-center py-4 text-gray-500">
                  No leads found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CustomerDatabaseMain = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDays, setFilterDays] = useState('total');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState({ show: false, lead: null });
  const [lastUpdated, setLastUpdated] = useState(0);
  const leadsPerPage = 10;

  const [vendorCount, setVendorCount] = useState(0);

  const fetchVendorsCount = useCallback(async () => {
    try {
      const res = await apiGetVendorsByService('Photography');
      if (Array.isArray(res?.data)) {
        setVendorCount(res.data.length);
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast.error('Failed to fetch vendors count');
    }
  }, []);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);

      const res = await apiGetAllCustomers();

      if (res?.data?.success) {
        const customers = res.data.customers || [];

        // sort latest first
        customers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setLeads(customers); // reuse leads state as customers
        setLastUpdated(Date.now());

        console.log('👥 Customers:', customers);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
    fetchVendorsCount();
    const intervalId = setInterval(fetchCustomers, 180000);
    return () => clearInterval(intervalId);
  }, [fetchCustomers, fetchVendorsCount]);

  useEffect(() => {
    if (location.state?.assignedLeadId) {
      const { assignmentType, assignmentName } = location.state;

      // console.log(' Lead assigned! Refetching data...');
      // console.log('Assignment Type:', assignmentType);
      // console.log('Assignment Name:', assignmentName);

      toast.success(
        `Lead ${location.state.isReassign ? 're-assigned' : 'assigned'} to ${
          assignmentType === 'single' ? 'vendor' : 'group'
        }: ${assignmentName}`,
      );

      fetchCustomers();

      setTimeout(() => {
        navigate(location.pathname, { replace: true, state: {} });
      }, 500);
    }
  }, [location.state, fetchCustomers, navigate, location.pathname]);

  useEffect(() => {
    const now = new Date();
    const filtered = leads.filter((lead) => {
      const leadDate = new Date(lead.eventDate || lead.createdAt);
      const withinDays =
        filterDays === 'total'
          ? true
          : (new Date() - leadDate) / (1000 * 60 * 60 * 24) <= filterDays;

      const matchesSearch =
        (lead.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.contact || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.address || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.serviceName || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (lead.leadType || '').toLowerCase().includes(searchTerm.toLowerCase());

      return withinDays && matchesSearch;
    });

    setFilteredLeads(filtered);
    setCurrentPage(1);
  }, [leads, filterDays, searchTerm]);

  const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);

  const handleDelete = (lead) => {
    setDeleteModal({ show: true, lead });
  };

  const confirmDelete = async () => {
    try {
      const lead = deleteModal.lead;

      await apiDeleteCustomer(lead._id);

      setLeads((prev) => prev.filter((l) => l._id !== lead._id));
      setDeleteModal({ show: false, lead: null });
      toast.success('Lead deleted successfully');
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Failed to delete lead');
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 md:ml-64 max-md:pt-16 overflow-hidden">
        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 flex justify-between items-start flex-shrink-0">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex flex-wrap gap-3 justify-between items-center mt-2 w-full">
              <div className="flex items-center border border-gray-300 rounded px-2 w-full sm:w-[70%]">
                <Search size={18} className="text-gray-400 mr-2" />
                <input
                  type="text"
                  placeholder="Search by name, email, contact, service, lead type..."
                  className="py-2 text-sm w-full outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="ml-4 flex gap-2">
                <select
                  value={filterDays}
                  onChange={(e) =>
                    setFilterDays(
                      e.target.value === 'total'
                        ? 'total'
                        : Number(e.target.value),
                    )
                  }
                  className="border border-gray-300 rounded px-3 py-1"
                >
                  <option value={7}>Last 7 days</option>
                  <option value={30}>Last 30 days</option>
                  <option value={90}>Last 90 days</option>
                  <option value="total">Total</option>
                </select>
              </div>
            </div>
            <h1 className="text-2xl md:text-[36px] font-semibold text-black">
              Customer Database <span className="font-semibold"></span>
            </h1>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              {[
                {
                  label: 'Total Customers',
                  value: filteredLeads.length,
                  icon: totalLeads,
                  change: `+${Math.floor(Math.random() * 20)}% from last month`,
                },
                {
                  label: 'Notification for customers',
                  value: '120',
                  icon: totalLeads,
                  change: ` 12.5% from last month`,
                },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-white p-4 border border-black shadow-sm flex items-center justify-between"
                >
                  <div>
                    <p className="text-black text-base md:text-[20px] font-medium font-poppins mb-1">
                      {stat.label}
                    </p>
                    <p className="text-base md:text-[20px] font-medium text-black">
                      {stat.value}
                    </p>
                    <p className="text-[16px] font-medium text-black mt-2">
                      {stat.change}
                    </p>
                  </div>
                  <img
                    src={resolveImageUrl(stat.icon)}
                    alt={`${stat.label} icon`}
                    className="w-8 h-8 object-contain"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mb-2">
              {lastUpdated > 0 && (
                <p className="text-sm text-gray-500">
                  Last updated at{' '}
                  <span className="font-medium text-black">
                    {new Date(lastUpdated).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </span>{' '}
                  <span className="italic">
                    (every 3 minutes automatically refreshing)
                  </span>
                </p>
              )}
              <button
                onClick={() => {
                  console.log('🔄 Manual refresh triggered');
                  fetchCustomers();
                }}
                className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh Now
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading leads...</p>
              </div>
            ) : (
              <LeadsTable
                leads={filteredLeads}
                selectedLeads={selectedLeads}
                setSelectedLeads={setSelectedLeads}
                currentPage={currentPage}
                leadsPerPage={leadsPerPage}
                handleDelete={handleDelete}
              />
            )}
            {/* Customer notification section */}
            <CustomerNotification />

            <div className="flex justify-end mt-4 gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Prev
              </button>
              <span className="px-3 py-1 border rounded">
                {currentPage} / {totalPages || 1}
              </span>
              <button
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-[calc(100%-2rem)] max-w-[400px]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black">Confirm Delete</h2>
              <button
                onClick={() => setDeleteModal({ show: false, lead: null })}
              >
                <X size={20} />
              </button>
            </div>
            <p className="mb-6 text-gray-700">
              Are you sure you want to delete lead{' '}
              <strong>{deleteModal.lead.name}</strong>?
            </p>
            <div className="flex justify-end gap-4">
              <button
                className="px-4 py-2 border rounded text-gray-700"
                onClick={() => setDeleteModal({ show: false, lead: null })}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDatabaseMain;
