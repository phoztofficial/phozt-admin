import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect, useRef } from "react";
import { apiGetVendorsByService } from '../../service/api';
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'react-toastify';

const MAX_PORTFOLIO_IMAGES = 50;
const MAX_PORTFOLIO_IMAGE_SIZE = 10 * 1024 * 1024;

// Sortable Image Component
const SortableImage = ({ id, preview, index, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
    cursor: 'grab'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="relative"
    >
      <div className="w-20 h-20 border rounded overflow-hidden bg-gray-50 hover:ring-2 hover:ring-blue-300">
        <img
          src={resolveImageUrl(preview)}
          alt={`Portfolio ${index + 1}`}
          className="w-full h-full object-cover pointer-events-none"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(index);
          }}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 z-20"
        >
          ×
        </button>
      </div>
      <div className="absolute top-1 left-1 bg-black/50 text-white text-xs px-1 rounded">
        {index + 1}
      </div>
      {preview?.startsWith('blob:') && (
        <div className="absolute bottom-1 left-1 bg-yellow-500 text-white text-[8px] px-1 rounded">
          NEW
        </div>
      )}
    </div>
  );
};

const AddVendorCard = ({ onAdd, onClose, editMode = false, initialData = null, selectedService }) => {
  const [formData, setFormData] = useState({
    studioName: "",
    studioDescription: "",
    eventLocation: "",
    rating: "",
    pricing: "",
    area: "",
    vendorSlug: "",
    services: ["", "", "", ""],
    portfolioImages: [],
    portfolioPreviews: [],
    existingPortfolioImages: [],
    isPremium: false,
    registeredVendor: ""
  });

  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showVendorDropdown, setShowVendorDropdown] = useState(false);
  const [selectedVendorName, setSelectedVendorName] = useState("");
  const dropdownRef = useRef(null);

  const fileInputRefs = useRef([]);

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch all vendors based on selected service
  useEffect(() => {
    const fetchVendors = async () => {
      if (!selectedService) {
        console.log('No service selected');
        setVendors([]);
        return;
      }

      console.log('Fetching vendors for service:', selectedService);
      setLoadingVendors(true);
      try {
        const response = await apiGetVendorsByService(selectedService);
        console.log('Vendors response:', response);
        console.log('Vendors data:', response.data);

        const vendorsList = response.data || [];
        setVendors(vendorsList);
        console.log('Vendors loaded:', vendorsList.length);

      } catch (error) {
        console.error('Error fetching vendors:', error);
        setVendors([]);
      } finally {
        setLoadingVendors(false);
      }
    };

    fetchVendors();
  }, [selectedService]);

  // Find and set selected vendor name when in edit mode
  useEffect(() => {
    if (editMode && initialData?.registeredVendor && vendors.length > 0) {
      const selectedVendor = vendors.find(v => v._id === initialData.registeredVendor);
      if (selectedVendor) {
        setSelectedVendorName(selectedVendor.businessName);
        setSearchQuery(selectedVendor.businessName);
      }
    }
  }, [editMode, initialData, vendors]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowVendorDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter vendors based on search query
  const filteredVendors = vendors.filter(vendor =>
    vendor.businessName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Initialize form with initialData when in edit mode
  useEffect(() => {
    if (editMode && initialData) {
      // Separate existing URLs from new files
      const existingUrls = (initialData.portfolioImages || []).filter(
        img => typeof img === 'string' && img.trim() !== ''
      );

      setFormData({
        studioName: initialData.studioName || "",
        studioDescription: initialData.studioDescription || "",
        eventLocation: initialData.eventLocation || "",
        rating: initialData.rating || "",
        pricing: initialData.pricing || "",
        area: initialData.area || "",
        vendorSlug: initialData.vendorSlug || "",
        services: initialData.services || ["", "", "", ""],
        portfolioImages: [], // New files to upload
        portfolioPreviews: existingUrls, // Show existing images as previews
        existingPortfolioImages: existingUrls, // Store existing URLs separately
        isPremium: initialData.isPremium || false,
        registeredVendor: initialData.registeredVendor || ""
      });
    }
  }, [editMode, initialData]);

  // FIXED: Handle drag end for reordering - properly copy arrays
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = parseInt(active.id.split('-')[1]);
      const newIndex = parseInt(over.id.split('-')[1]);

      if (!isNaN(oldIndex) && !isNaN(newIndex) && oldIndex >= 0 && newIndex >= 0) {
        // Create new arrays by properly copying the existing ones
        setFormData((prev) => {
          // Create copies of the arrays
          const newPortfolioImages = [...prev.portfolioImages];
          const newPortfolioPreviews = [...prev.portfolioPreviews];
          const newExistingImages = [...prev.existingPortfolioImages];
          
          // Perform the moves
          return {
            ...prev,
            portfolioImages: arrayMove(newPortfolioImages, oldIndex, newIndex),
            portfolioPreviews: arrayMove(newPortfolioPreviews, oldIndex, newIndex),
            existingPortfolioImages: arrayMove(newExistingImages, oldIndex, newIndex)
          };
        });
      }
    }
  };

  const handleSubmit = () => {
    // Combine existing images with new files
    const allPortfolioImages = [
      ...formData.existingPortfolioImages, // Keep existing URLs
      ...formData.portfolioImages // Add new files
    ];

    const cardData = {
      studioName: formData.studioName || "Unnamed Studio",
      studioDescription: formData.studioDescription || "No description provided",
      eventLocation: formData.eventLocation || "",
      rating: formData.rating || "",
      pricing: formData.pricing || "",
      area: formData.area || "",
      vendorSlug: formData.vendorSlug || "",
      services: formData.services.filter(s => s.trim()),
      portfolioImages: allPortfolioImages, // Send combined array
      portfolioPreviews: [...formData.existingPortfolioImages, ...formData.portfolioPreviews.filter(p => p.startsWith('blob:'))],
      selected: false,
      isPremium: formData.isPremium,
      registeredVendor: formData.registeredVendor
    };

    if (onAdd) {
      onAdd(cardData);
    }
    if (onClose) {
      onClose();
    }
  };

  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  // When a vendor is selected from dropdown - ONLY sets the registeredVendor ID
  const handleSelectVendor = (vendor) => {
    console.log('Selected vendor ID:', vendor._id);
    setFormData({
      ...formData,
      registeredVendor: vendor._id || ""
    });
    setSelectedVendorName(vendor.businessName);
    setSearchQuery(vendor.businessName);
    setShowVendorDropdown(false);
  };

  const handleServiceChange = (index, value) => {
    const newServices = [...formData.services];
    newServices[index] = value;
    setFormData({
      ...formData,
      services: newServices,
    });
  };

  // Handle portfolio image upload - appends files
  const handlePortfolioImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (formData.portfolioPreviews.length + files.length > MAX_PORTFOLIO_IMAGES) {
      toast.error(`A vendor can have at most ${MAX_PORTFOLIO_IMAGES} portfolio images`);
      e.target.value = '';
      return;
    }

    if (files.some((file) => !file.type.startsWith('image/'))) {
      toast.error('Only image files can be added to the portfolio');
      e.target.value = '';
      return;
    }

    if (files.some((file) => file.size > MAX_PORTFOLIO_IMAGE_SIZE)) {
      toast.error('Each portfolio image must be 10 MB or smaller');
      e.target.value = '';
      return;
    }

    // Create new arrays by appending to existing ones
    const newPortfolioImages = [...formData.portfolioImages];
    const newPortfolioPreviews = [...formData.portfolioPreviews];

    // Add each file to the end of the arrays
    files.forEach((file) => {
      const previewUrl = URL.createObjectURL(file);
      newPortfolioImages.push(file);
      newPortfolioPreviews.push(previewUrl);
    });

    setFormData({
      ...formData,
      portfolioImages: newPortfolioImages,
      portfolioPreviews: newPortfolioPreviews
    });

    // Clear the input value to allow selecting same files again
    e.target.value = '';
  };

  // Remove portfolio image
  const removePortfolioImage = (index) => {
    const preview = formData.portfolioPreviews[index];

    // Check if it's an existing image (URL) or new upload (blob)
    if (preview && preview.startsWith('blob:')) {
      // Remove from new uploads
      URL.revokeObjectURL(preview);
      const newPortfolioImages = [...formData.portfolioImages];
      const newPortfolioPreviews = [...formData.portfolioPreviews];
      newPortfolioImages.splice(index, 1);
      newPortfolioPreviews.splice(index, 1);

      setFormData({
        ...formData,
        portfolioImages: newPortfolioImages,
        portfolioPreviews: newPortfolioPreviews
      });
    } else {
      // Remove from existing images
      const newExistingImages = [...formData.existingPortfolioImages];
      const newPreviews = [...formData.portfolioPreviews];
      newExistingImages.splice(index, 1);
      newPreviews.splice(index, 1);

      setFormData({
        ...formData,
        existingPortfolioImages: newExistingImages,
        portfolioPreviews: newPreviews
      });
    }

    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index].value = '';
    }
  };

  // FIXED: Cleanup blob URLs on unmount only - not during reordering
  useEffect(() => {
    // Store the current previews to cleanup on unmount
    const previewsToCleanup = formData.portfolioPreviews.filter(p => p?.startsWith('blob:'));
    
    return () => {
      // Only cleanup when component unmounts
      previewsToCleanup.forEach(preview => {
        if (preview) {
          URL.revokeObjectURL(preview);
        }
      });
    };
  }, []); // Empty dependency array - only runs on unmount

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white w-[900px] rounded-md shadow-lg p-6 relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3 mb-6 sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">
            {editMode ? "Edit Vendor" : "Add New Vendor"}
          </h2>
          <button
            onClick={onClose}
            className="text-xl font-semibold hover:text-gray-700"
          >
            ×
          </button>
        </div>

        {/* Section Title */}
        <h3 className="text-base font-semibold mb-4 border-b pb-2">
          {editMode ? "Edit Vendor" : "Add a New Vendor"}
        </h3>

        {/* Selected Service Info */}
        {selectedService && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-700">
              <span className="font-medium">Service:</span> {selectedService}
            </p>
          </div>
        )}

        {/* Form */}
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Studio Name - Manual entry only */}
            <div>
              <label className="text-sm font-medium">Studio Name *</label>
              <input
                type="text"
                className="w-full border rounded px-3 py-2 text-sm"
                placeholder="Enter studio name manually"
                value={formData.studioName}
                onChange={(e) => handleChange("studioName", e.target.value)}
              />
            </div>

            {/* Is Premium Checkbox */}
            <div>
              <label className="text-sm font-medium block mb-1">Premium Status</label>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPremium"
                  checked={formData.isPremium}
                  onChange={(e) => handleChange("isPremium", e.target.checked)}
                  className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="isPremium" className="text-sm text-gray-700">
                  Is Premium Vendor?
                </label>
              </div>
            </div>

            {/* Registered Vendor ID - WITH DROPDOWN that shows business names but stores ID */}
            <div className="relative" ref={dropdownRef}>
              <label className="text-sm font-medium">Registered Vendor (Optional)</label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2 text-sm pr-8"
                  placeholder="Search and select vendor"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowVendorDropdown(true);
                  }}
                  onFocus={() => setShowVendorDropdown(true)}
                />
                <MagnifyingGlassIcon className="h-4 w-4 absolute right-3 top-3 text-gray-400" />
              </div>

              {/* Dropdown showing business names - selects ID only */}
              {showVendorDropdown && selectedService && (
                <div className="absolute z-20 mt-1 w-full bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {loadingVendors ? (
                    <div className="p-3 text-sm text-gray-500">Loading vendors...</div>
                  ) : filteredVendors.length > 0 ? (
                    filteredVendors.map((vendor) => (
                      <div
                        key={vendor._id}
                        className={`p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 ${formData.registeredVendor === vendor._id ? 'bg-blue-50' : ''
                          }`}
                        onClick={() => handleSelectVendor(vendor)}
                      >
                        {/* Show business name in dropdown */}
                        <p className="font-medium text-sm">{vendor.businessName}</p>
                        <p className="text-xs text-gray-500">
                          {vendor.city} • {vendor.mobile}
                        </p>
                        {formData.registeredVendor === vendor._id && (
                          <p className="text-xs text-blue-600">✓ Selected</p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-sm text-gray-500">
                      {searchQuery ? 'No vendors found' : 'No vendors available'}
                    </div>
                  )}
                </div>
              )}

              {/* Show selected vendor info */}
              {formData.registeredVendor && (
                <div className="mt-1">
                  <p className="text-xs text-green-600">
                    ✓ Vendor is selected
                  </p>
                </div>
              )}
            </div>

            {/* Vendor Slug Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Vendor Slug / URL
              </label>
              <input
                type="text"
                value={formData.vendorSlug}
                onChange={(e) => handleChange('vendorSlug', e.target.value)}
                placeholder="e.g., /best-photographer-in-bangalore"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Studio Description</label>
              <textarea
                className="w-full border rounded px-3 py-2 text-sm h-24"
                placeholder="Enter studio description"
                value={formData.studioDescription}
                onChange={(e) => handleChange("studioDescription", e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Event Location (L1)</label>
              <input
                className="w-full border rounded px-3 py-2 text-sm"
                placeholder="Enter event location"
                value={formData.eventLocation}
                onChange={(e) => handleChange("eventLocation", e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Rating (L2)</label>
              <input
                className="w-full border rounded px-3 py-2 text-sm"
                placeholder="Enter rating (e.g., 4.6)"
                value={formData.rating}
                onChange={(e) => handleChange("rating", e.target.value)}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Pricing (I3)</label>
              <input
                type="text"
                placeholder="Enter pricing (e.g. 5000 or 5k-10k)"
                className="w-full border rounded px-3 py-2 text-sm"
                value={formData.pricing}
                onChange={(e) => handleChange("pricing", e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Area (I4)</label>
              <input
                className="w-full border rounded px-3 py-2 text-sm"
                placeholder="Enter service area"
                value={formData.area}
                onChange={(e) => handleChange("area", e.target.value)}
              />
            </div>

            {/* Services */}
            <div>
              <label className="text-sm font-medium block mb-2">
                Services
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  "Candid photography",
                  "Drone services",
                  "Traditional photo and video",
                  "Editing and Album Design",
                ].map((placeholder, index) => (
                  <div key={index} className="space-y-1">
                    <input
                      className="w-full border rounded px-3 py-2 text-sm"
                      placeholder={placeholder}
                      value={formData.services[index] || ""}
                      onChange={(e) => handleServiceChange(index, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Portfolio Images with Drag & Drop */}
            <div>
              <label className="text-sm font-medium block mb-2">
                Portfolio Images (Drag to reorder)
              </label>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={formData.portfolioPreviews.map((_, index) => `image-${index}`)}
                  strategy={rectSortingStrategy}
                >
                  <div className="grid grid-cols-5 gap-3 mb-3">
                    {formData.portfolioPreviews.map((preview, index) => (
                      <SortableImage
                        key={`image-${index}-${preview?.substring(0, 20) || index}`}
                        id={`image-${index}`}
                        preview={preview}
                        index={index}
                        onRemove={removePortfolioImage}
                      />
                    ))}
                  </div>
                </SortableContext>

                {/* Add More Button */}
                <div className="grid grid-cols-5 gap-3 mb-3">
                  <div className="relative">
                    <label className="w-20 h-20 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 text-sm cursor-pointer hover:bg-gray-50 hover:border-gray-400">
                      <span className="text-lg">+</span>
                      <span className="text-xs">Add More</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handlePortfolioImageUpload}
                      />
                    </label>
                  </div>
                </div>
              </DndContext>

              {/* Instructions */}
              <p className="text-xs text-gray-500 mt-2">
                Up to 50 images, 10 MB each. Drag images to reorder.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="border rounded px-5 py-2 text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-black text-white rounded px-5 py-2 text-sm hover:bg-gray-800"
          >
            {editMode ? "Update Vendor" : "Add Vendor"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddVendorCard;
