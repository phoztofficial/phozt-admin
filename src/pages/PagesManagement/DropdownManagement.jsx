import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Edit, Trash2, Plus, X, Search, Star } from "lucide-react";
import Sidebar from "../../components/Sidebar";

import {
  createSubService,
  fetchAllSubServices,
  updateSubService,
  deleteSubService,
  fetchAllNavigations,
  clearError,
  clearSuccess
} from "../../redux/navigationSlice";

// Monochrome Black & White WhatsApp SVG Component
const WhatsAppIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`fill-current ${className}`} viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.842-1.001z" />
  </svg>
);

const DropdownManagement = () => {
  const dispatch = useDispatch();

  const { navigations, subServices, loading, error, success } = useSelector(
    (state) => state.navigation
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const emptyForm = {
    navigationServiceId: "",
    title: "",
    description: "",
    events: "",
    duration: "",
    price: "",
    includedServices: "",
    rating: "",
    reviews: "",
    buttonTitle: "Explore Packages",
    quoteButtonTitle: "Get Free Quote",
    whatsapp: "",
    active: true
  };

  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    dispatch(fetchAllNavigations());
    dispatch(fetchAllSubServices());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      dispatch(clearSuccess());
    }
    if (error) {
      console.error("Error:", error);
      dispatch(clearError());
    }
  }, [success, error, dispatch]);

  const openAddModal = () => {
    setEditingService(null);
    setFormData(emptyForm);
    setImagePreview(null);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service._id);
    setFormData({
      navigationServiceId:
        service.navigationService?._id || service.navigationService || "",
      title: service.title || "",
      description: service.description || "",
      events: service.stats?.events || "",
      duration: service.stats?.duration || "",
      price: service.stats?.price || "",
      includedServices: Array.isArray(service.includedServices)
        ? service.includedServices.join(", ")
        : "",
      rating: service.rating?.value ?? "",
      reviews: service.rating?.reviews ?? "",
      buttonTitle: service.buttons?.packageText || "Explore Packages",
      quoteButtonTitle: service.buttons?.quoteText || "Get Free Quote",
      whatsapp: service.whatsapp || "",
      active: service.active ?? true
    });
    setImagePreview(service.image || null);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
    setFormData(emptyForm);
    setImagePreview(null);
    setImageFile(null);
    setIsProcessing(false);
  };

  const handleSave = async () => {
    if (!formData.navigationServiceId) {
      alert("Please select a parent navigation service");
      return;
    }
    if (!formData.title.trim()) {
      alert("Sub-service title is required");
      return;
    }

    setIsProcessing(true);

    const subServiceData = {
      navigationService: formData.navigationServiceId,
      title: formData.title,
      description: formData.description,
      stats: {
        events: formData.events,
        duration: formData.duration,
        price: formData.price
      },
      includedServices: formData.includedServices
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      rating: {
        value: Number(formData.rating) || 0,
        reviews: Number(formData.reviews) || 0
      },
      buttons: {
        packageText: formData.buttonTitle,
        quoteText: formData.quoteButtonTitle
      },
      whatsapp: formData.whatsapp,
      active: formData.active
    };

    try {
      if (editingService) {
        await dispatch(
          updateSubService({
            id: editingService,
            data: subServiceData,
            imageFile: imageFile
          })
        ).unwrap();
      } else {
        await dispatch(
          createSubService({
            data: subServiceData,
            imageFile: imageFile
          })
        ).unwrap();
      }
      closeModal();
    } catch (err) {
      console.error("Failed to save sub-service:", err);
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this sub-service?")) {
      try {
        await dispatch(deleteSubService(id)).unwrap();
      } catch (err) {
        console.error("Failed to delete sub-service:", err);
      }
    }
  };

  const getNavigationTitle = (navigationService) => {
    if (!navigationService) return "Unknown Service";
    if (typeof navigationService === "object") return navigationService.title || "Unknown Service";
    if (typeof navigationService === "string") {
      const nav = (navigations || []).find((n) => n._id === navigationService);
      return nav ? nav.title : "Unknown Service";
    }
    return "Unknown Service";
  };

  const filteredServices = (subServices || []).filter((s) => {
    const term = searchTerm.toLowerCase();
    const titleMatch = s.title?.toLowerCase().includes(term);
    const descMatch = s.description?.toLowerCase().includes(term);
    const navMatch = getNavigationTitle(s.navigationService).toLowerCase().includes(term);
    return titleMatch || descMatch || navMatch;
  });

  const activeNavigations = (navigations || []).filter((nav) => nav.active);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 p-6 overflow-y-auto">
        <div className="mb-8">
          <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Sub-Service Management</h1>
              <p className="text-gray-600 mt-1">Manage sub-services under navigation services</p>
            </div>
            <button
              onClick={openAddModal}
              disabled={loading}
              className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
            >
              <Plus size={18} /> Add Sub-Service
            </button>
          </div>

          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Search sub-services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Sub-Services Grid Display */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredServices.map((service) => (
            <div key={service._id} className="bg-white border border-gray-200 rounded-2xl p-6 relative flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-semibold uppercase tracking-wider rounded-full">
                    {getNavigationTitle(service.navigationService)}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => openEditModal(service)} className="p-1 text-gray-600 hover:text-black">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(service._id)} className="p-1 text-gray-600 hover:text-red-600">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{service.description}</p>

                {/* Stats Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {service.stats?.events && (
                    <span className="px-3 py-1 border border-gray-300 rounded-lg text-xs font-medium text-gray-700">
                      {service.stats.events}
                    </span>
                  )}
                  {service.stats?.duration && (
                    <span className="px-3 py-1 border border-gray-300 rounded-lg text-xs font-medium text-gray-700">
                      {service.stats.duration}
                    </span>
                  )}
                  {service.stats?.price && (
                    <span className="px-3 py-1 border border-gray-300 rounded-lg text-xs font-medium text-gray-700">
                      {service.stats.price}
                    </span>
                  )}
                </div>

                <hr className="my-4 border-gray-100" />

                {/* Included Services */}
                {service.includedServices?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Included Services</p>
                    <div className="flex flex-wrap gap-2 items-center">
                      {service.includedServices.map((item, idx) => (
                        <span key={idx} className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-700">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safe Rating Rendering */}
                {service.rating && typeof service.rating === "object" && service.rating.value > 0 && (
                  <div className="flex items-center gap-1 text-sm font-semibold mb-6">
                    <Star size={16} className="fill-black text-black" />
                    <span>{service.rating.value}</span>
                    <span className="text-gray-400 font-normal">({service.rating.reviews ?? 0} Reviews)</span>
                  </div>
                )}
              </div>

              {/* Dynamic Buttons */}
              <div className="flex gap-3 items-center pt-4 border-t border-gray-100">
                <button className="flex-1 py-3 px-4 bg-black text-white font-medium text-sm rounded-xl">
                  {service.buttons?.packageText || "Explore Packages"}
                </button>
                <button className="flex-1 py-3 px-4 bg-white border border-black font-medium text-sm rounded-xl text-black">
                  {service.buttons?.quoteText || "Get Free Quote"}
                </button>
                {service.whatsapp && (
                  <a
                    href={`https://wa.me/${service.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 border border-gray-300 rounded-xl hover:bg-gray-100 transition flex items-center justify-center text-black"
                    title="Chat on WhatsApp"
                  >
                    <WhatsAppIcon className="w-5 h-5 text-black" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-gray-200 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">{editingService ? "Edit Sub-Service" : "Add Sub-Service"}</h2>
              <button onClick={closeModal} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Parent Service *</label>
                <select
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                  value={formData.navigationServiceId}
                  onChange={(e) => setFormData({ ...formData, navigationServiceId: e.target.value })}
                >
                  <option value="">Select Parent Navigation</option>
                  {activeNavigations.map((nav) => (
                    <option key={nav._id} value={nav._id}>{nav.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Product Launch Events"
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Service description..."
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {/* Stats Group */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Events Stat</label>
                  <input
                    type="text"
                    placeholder="e.g. 195+ Events"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.events}
                    onChange={(e) => setFormData({ ...formData, events: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Duration Stat</label>
                  <input
                    type="text"
                    placeholder="e.g. 30-90 Days"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Price Stat</label>
                  <input
                    type="text"
                    placeholder="e.g. From 2.5L"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Included Services (comma separated)</label>
                <input
                  type="text"
                  placeholder="Photography, Decoration, Catering, AV Systems"
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                  value={formData.includedServices}
                  onChange={(e) => setFormData({ ...formData, includedServices: e.target.value })}
                />
              </div>

              {/* Ratings */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Rating Value</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="4.9"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Review Count</label>
                  <input
                    type="number"
                    placeholder="230"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.reviews}
                    onChange={(e) => setFormData({ ...formData, reviews: e.target.value })}
                  />
                </div>
              </div>

              {/* Buttons and WhatsApp Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Explore Button Label</label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.buttonTitle}
                    onChange={(e) => setFormData({ ...formData, buttonTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Quote Button Label</label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                    value={formData.quoteButtonTitle}
                    onChange={(e) => setFormData({ ...formData, quoteButtonTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">WhatsApp Number</label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 flex items-center pointer-events-none text-black">
                      <WhatsAppIcon className="w-4 h-4 text-black" />
                    </div>
                    <input
                      type="text"
                      placeholder="919876543210"
                      className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
              <button onClick={closeModal} className="px-4 py-2 border rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={handleSave} disabled={isProcessing} className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium">
                {isProcessing ? "Saving..." : editingService ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DropdownManagement;