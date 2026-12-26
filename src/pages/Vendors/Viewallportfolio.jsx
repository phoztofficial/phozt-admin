import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import Sidebar from '../../components/Sidebar';

const ViewAllPortfolio = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { categoryName, vendor, portfolio } = location.state || {};
  const [selectedImage, setSelectedImage] = useState(null);

  // Find the section for this category
  const section = portfolio?.sections?.find((s) => s.name === categoryName);
  const images = section?.images || [];

  const handleBack = () => {
    navigate(-1);
  };

  const openImageModal = (imageUrl) => {
    setSelectedImage(imageUrl);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  if (!categoryName || !vendor || images.length === 0) {
    return (
      <div className="flex h-screen bg-white">
        <Sidebar />
        <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              No Images Found
            </h2>
            <p className="text-gray-500 mb-4">
              There are no images in this category.
            </p>
            <button
              onClick={handleBack}
              className="px-4 py-2 border border-black hover:bg-gray-50"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {categoryName} Portfolio
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {vendor.businessName} • {images.length}{' '}
                {images.length === 1 ? 'image' : 'images'}
              </p>
            </div>
          </div>
        </div>

        {/* Images Grid - Simple and Clean */}
        <div className="flex-1 overflow-auto p-3 md:p-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((imageUrl, idx) => (
                <div
                  key={idx}
                  className="aspect-square bg-white border border-gray-300 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => openImageModal(imageUrl)}
                >
                  <img
                    src={resolveImageUrl(imageUrl)}
                    alt={`${categoryName} ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src =
                        'https://via.placeholder.com/400x400?text=Image+Not+Found';
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Modal - Only shows clicked image */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={closeImageModal}
        >
          <div className="relative max-w-5xl max-h-full">
            <button
              onClick={closeImageModal}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
            >
              <X className="w-8 h-8" />
            </button>
            <img
              src={resolveImageUrl(selectedImage)}
              alt="Portfolio Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewAllPortfolio;
