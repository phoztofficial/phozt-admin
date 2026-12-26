import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGetVendorPortfolioById } from '../../service/api';

const PortfolioSection = ({ vendor }) => {
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  const portfolioCategories = [
    { id: 1, name: 'Wedding', icon: '💒' },
    { id: 2, name: 'House warming', icon: '🏠' },
    { id: 3, name: 'Birthday', icon: '🎂' },
    { id: 4, name: 'Engagement', icon: '💍' },
    { id: 5, name: 'Naming Ceremony (Namkaran)', icon: '👶' },
    { id: 6, name: 'Baby Shower (Seemantham)', icon: '🎀' },
    { id: 7, name: 'Baby Welcoming', icon: '🚼' },
    { id: 8, name: 'Upcnayanam (Thread Ceremony)', icon: '🧵' },
    { id: 9, name: 'Puberty Ceremony', icon: '🌟' },
  ];

  useEffect(() => {
    const fetchPortfolio = async () => {
      if (!vendor?._id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await apiGetVendorPortfolioById(vendor._id);
        setPortfolio(res?.data?.portfolio || null);
      } catch (error) {
        console.error('Failed to fetch portfolio:', error);
        setPortfolio(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, [vendor?._id]);

  const handleViewAll = (categoryName) => {
    navigate('/view-all-portfolio', {
      state: {
        categoryName,
        vendor,
        portfolio,
      },
    });
  };

  const openImageModal = (imageUrl) => {
    setSelectedImage(imageUrl);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        <span className="ml-3 text-gray-600">Loading portfolio...</span>
      </div>
    );
  }

  if (!portfolio || !portfolio.sections || portfolio.sections.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8">
          <svg
            className="mx-auto h-12 w-12 text-gray-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Portfolio Yet
          </h3>
          <p className="text-gray-500">
            This vendor hasn't uploaded any portfolio images yet.
          </p>
        </div>
      </div>
    );
  }

  const sectionData = portfolio.sections || [];

  return (
    <div className="space-y-8">
      {portfolioCategories.map((category) => {
        const section = sectionData.find((s) => s.name === category.name);
        const sectionImages = section?.images || [];

        // Skip categories with no images
        if (sectionImages.length === 0) {
          return null;
        }

        return (
          <div
            key={category.id}
            className="border-b border-gray-200 pb-6 last:border-b-0"
          >
            {/* Category Header with View All Button */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{category.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900">
                  {category.name}
                </h3>
                <span className="text-sm text-gray-500 font-medium">
                  ({sectionImages.length}{' '}
                  {sectionImages.length === 1 ? 'image' : 'images'})
                </span>
              </div>

              {/* View All Button - Always visible for all categories with images */}
              <button
                onClick={() => handleViewAll(category.name)}
                className="px-4 py-2 text-sm font-medium text-black border border-black hover:bg-gray-100 transition-colors"
              >
                View All
              </button>
            </div>

            {/* Images Grid - Show first 4 images */}
            <div className="grid grid-cols-4 gap-4">
              {sectionImages.slice(0, 4).map((imageUrl, idx) => (
                <div
                  key={idx}
                  className="aspect-video bg-white border border-gray-300 rounded-lg overflow-hidden cursor-pointer group hover:shadow-lg transition-all"
                  onClick={() => openImageModal(imageUrl)}
                >
                  <img
                    src={resolveImageUrl(imageUrl)}
                    alt={`${category.name} ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src =
                        'https://via.placeholder.com/400x300?text=Image+Not+Found';
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Show count if more than 4 images */}
            {sectionImages.length > 4 && (
              <div className="mt-3 text-center">
                <span className="text-sm text-gray-600">
                  +{sectionImages.length - 4} more{' '}
                  {sectionImages.length - 4 === 1 ? 'image' : 'images'}
                </span>
              </div>
            )}
          </div>
        );
      })}

      {/* If no sections have images, show empty state */}
      {sectionData.every(
        (section) => !section.images || section.images.length === 0,
      ) && (
        <div className="text-center py-12">
          <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8">
            <svg
              className="mx-auto h-12 w-12 text-gray-400 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Portfolio Images
            </h3>
            <p className="text-gray-500">
              This vendor hasn't uploaded any portfolio images yet.
            </p>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={closeImageModal}
        >
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={closeImageModal}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
            >
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <img
              src={resolveImageUrl(selectedImage)}
              alt="Portfolio Preview"
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioSection;
