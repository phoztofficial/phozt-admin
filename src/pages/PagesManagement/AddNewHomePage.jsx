import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Content from '../../components/Page HomePage/Content';
import Seo from '../../components/Page HomePage/Seo';
import Blocks from '../../components/Page HomePage/Blocks';
import InternalLinks from '../../components/Page HomePage/InternalLinks';
import OtherVendors from '../../components/Page HomePage/OtherVendors';
import Reviews from '../../components/Page HomePage/Reviews';
import Faqs from '../../components/Page HomePage/Faqs';
import RatingSchema from '../../components/Page HomePage/RatingSchema';
import {
  createHomePage,
  updateHomePage,
  clearHomePagesError,
  clearHomePagesSuccess,
  fetchHomePageById,
} from '../../redux/homePageSlice';
import { fetchCities } from '../../redux/citiesSlice';
import { toast } from 'react-toastify';

const AddNewHomePage = ({ onClose, editMode = false, homePageId = null }) => {
  const dispatch = useDispatch();

  const { loading, error, success, message, currentHomePage } = useSelector(
    (state) => state.homepages
  );
  const { cities, loading: citiesLoading } = useSelector(
    (state) => state.cities
  );

  const [activeTab, setActiveTab] = useState('Basic Info');
  const [formData, setFormData] = useState({
    basicInfo: {
      pageTitle: '',
      slugUrl: '',
      h1Description: '',
      location: '',
      parentPage: '',
      status: 'Published',
      bannerImage: '',
    },
    content: {
      mainHeading: '',
      mainTitle: '',
      mainDescription: '',
      subDescription: '',
      sections: [],
    },
    seo: {
      metaTitle: '',
      metaDescription: '',
      focusedKeyword: '',
    },
    blocks: [],
    internalLinks: {
      blockName: '',
      urls: [],
      linkBlocks: [],
    },
    otherVendors: [],
    reviews: [],
    topSearches: [],
    faqs: [],
    ratingSchema: {
      enabled: true,
      schemaType: 'LocalBusiness',
      itemName: '',
      description: '',
      ratingValue: '',
      reviewCount: '',
      bestRating: 5,
      worstRating: 1,
    },
  });

  const tabs = [
    'Basic Info',
    'Content',
    'SEO',
    'Blocks',
    'Internal Links',
    'Other Vendors',
    'Reviews',
    'FAQs',
    'Rating Schema',
    'Top Searches',
  ];

  // Fetch cities on component mount
  useEffect(() => {
    dispatch(fetchCities());
  }, [dispatch]);

  // Load data for edit mode
  useEffect(() => {
    if (editMode && homePageId) {
      if (!currentHomePage || currentHomePage._id !== homePageId) {
        dispatch(fetchHomePageById(homePageId));
      } else if (currentHomePage._id === homePageId) {
        setFormData({
          basicInfo: {
            pageTitle: currentHomePage.basicInfo?.pageTitle || '',
            slugUrl: currentHomePage.basicInfo?.slugUrl || '',
            h1Description: currentHomePage.basicInfo?.h1Description || '',
            location: currentHomePage.basicInfo?.location || '',
            parentPage: currentHomePage.basicInfo?.parentPage || '',
            status: currentHomePage.basicInfo?.status || 'Published',
            bannerImage: currentHomePage.basicInfo?.bannerImage || '',
          },
          content: {
            mainHeading: currentHomePage.content?.mainHeading || '',
            mainTitle: currentHomePage.content?.mainTitle || '',
            mainDescription: currentHomePage.content?.mainDescription || '',
            subDescription: currentHomePage.content?.subDescription || '',
            sections: currentHomePage.content?.sections || [],
          },
          seo: currentHomePage.seo || {
            metaTitle: '',
            metaDescription: '',
            focusedKeyword: '',
          },
          blocks: currentHomePage.blocks || [],
          internalLinks: currentHomePage.internalLinks || {
            blockName: '',
            urls: [],
            linkBlocks: [],
          },
          otherVendors: currentHomePage.otherVendors || [],
          reviews: currentHomePage.reviews || [],
          topSearches: currentHomePage.topSearches || [],
          faqs: currentHomePage.faqs || [],
          ratingSchema: currentHomePage.ratingSchema || {
            enabled: true,
            schemaType: 'LocalBusiness',
            itemName: '',
            description: '',
            ratingValue: '',
            reviewCount: '',
            bestRating: 5,
            worstRating: 1,
          },
        });
      }
    }
  }, [editMode, homePageId, currentHomePage, dispatch]);

  // Handle success and error messages
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearHomePagesError());
    }

    if (success && message) {
      toast.success(message);
      dispatch(clearHomePagesSuccess());

      if (onClose) {
        setTimeout(() => onClose(), 1000);
      }
    }
  }, [error, success, message, dispatch, onClose]);

  const handleInputChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  // Use useCallback to prevent infinite loops
  const handleContentUpdate = useCallback((contentData) => {
    setFormData((prev) => ({
      ...prev,
      content: contentData,
    }));
  }, []);

  const handleSeoUpdate = useCallback((seoData) => {
    setFormData((prev) => ({
      ...prev,
      seo: seoData,
    }));
  }, []);

  const handleBlocksUpdate = useCallback((blocksData) => {
    setFormData((prev) => ({
      ...prev,
      blocks: blocksData,
    }));
  }, []);

  const handleInternalLinksUpdate = useCallback((internalLinksData) => {
    setFormData((prev) => ({
      ...prev,
      internalLinks: internalLinksData,
    }));
  }, []);

  const handleOtherVendorsUpdate = useCallback((otherVendorsData) => {
    setFormData((prev) => ({
      ...prev,
      otherVendors: otherVendorsData,
    }));
  }, []);

  // Handle banner image upload
  const handleBannerImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, GIF, WEBP)');
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    try {
      const previewUrl = URL.createObjectURL(file);

      setFormData((prev) => ({
        ...prev,
        basicInfo: {
          ...prev.basicInfo,
          bannerImage: previewUrl,
          bannerImageFile: file,
        },
      }));

      toast.success('Banner image ready for upload');
    } catch (error) {
      toast.error('Failed to process banner image');
      console.error('Banner upload error:', error);
    }
  };

  const handleSubmit = () => {
    console.log('=== SUBMIT BUTTON CLICKED ===');
    console.log('Edit Mode:', editMode);
    console.log('Home Page ID:', homePageId);
    console.log('Current Form Data:', formData);

    if (!formData.basicInfo.pageTitle.trim()) {
      console.error('❌ Validation Failed: Page title is empty');
      toast.error('Page title is required');
      return;
    }

    console.log('✅ Validation Passed');

    const formDataToSend = new FormData();

    // Clean blocks data
    const blocksWithoutFiles = formData.blocks.map((block) => {
      const { imageFile, ...blockWithoutFile } = block;
      return blockWithoutFile;
    });

    // Clean otherVendors data
    const otherVendorsWithoutFiles = formData.otherVendors.map(
      (section, sectionIndex) => ({
        ...section,
        vendors: section.vendors
          ? section.vendors.map((vendor, vendorIndex) => ({
              ...vendor,
              portfolioImages: vendor.portfolioImages
                ? vendor.portfolioImages.filter(
                    (img) => typeof img === 'string'
                  )
                : [],
            }))
          : [],
      })
    );

    const dataToSend = {
      basicInfo: {
        pageTitle: formData.basicInfo.pageTitle?.trim() || '',
        slugUrl: formData.basicInfo.slugUrl?.trim() || '',
        h1Description: formData.basicInfo.h1Description?.trim() || '',
        location: formData.basicInfo.location || '',
        parentPage: formData.basicInfo.parentPage || '',
        status: formData.basicInfo.status || 'Published',
        bannerImage: formData.basicInfo.bannerImageFile
          ? ''
          : formData.basicInfo.bannerImage,
      },
      content: formData.content,
      seo: formData.seo,
      blocks: blocksWithoutFiles,
      internalLinks: formData.internalLinks,
      otherVendors: otherVendorsWithoutFiles,
      reviews: formData.reviews,
      topSearches: formData.topSearches,
      faqs: formData.faqs,
      ratingSchema: formData.ratingSchema,
    };

    console.log('📦 Data to Send (JSON):', dataToSend);

    formDataToSend.append('data', JSON.stringify(dataToSend));

    // Add banner image
    if (formData.basicInfo.bannerImageFile) {
      formDataToSend.append('bannerImage', formData.basicInfo.bannerImageFile);
      console.log(
        '🖼️ Banner Image Added:',
        formData.basicInfo.bannerImageFile.name
      );
    }

    // Add block images
    formData.blocks.forEach((block, index) => {
      if (block.imageFile) {
        formDataToSend.append(`blockImage${index}`, block.imageFile);
        console.log(`🖼️ Block Image ${index} Added:`, block.imageFile.name);
      }
    });

    // Add other vendor portfolio images
    formData.otherVendors.forEach((section, sectionIndex) => {
      if (section.vendors && Array.isArray(section.vendors)) {
        section.vendors.forEach((vendor, vendorIndex) => {
          if (vendor.portfolioImages && Array.isArray(vendor.portfolioImages)) {
            const portfolioFiles = vendor.portfolioImages.filter(
              (img) => img instanceof File
            );

            portfolioFiles.forEach((file, fileIndex) => {
              formDataToSend.append(
                `otherVendor${sectionIndex}_vendor${vendorIndex}_portfolio${fileIndex}`,
                file
              );
              console.log(`🖼️ Portfolio Image Added:`, file.name);
            });
          }
        });
      }
    });

    console.log('📋 FormData Summary:', {
      hasData: formDataToSend.has('data'),
      hasBannerImage: formDataToSend.has('bannerImage'),
      blockImageCount: formData.blocks.filter((b) => b.imageFile).length,
      otherVendorSections: formData.otherVendors.length,
    });

    // Log all FormData entries
    console.log('📄 All FormData Entries:');
    for (let [key, value] of formDataToSend.entries()) {
      console.log(
        `  ${key}:`,
        value instanceof File
          ? `FILE: ${value.name}`
          : typeof value === 'string' && value.length > 100
          ? `STRING: ${value.substring(0, 100)}...`
          : value
      );
    }

    if (editMode && homePageId) {
      console.log('🔄 Dispatching UPDATE action...');
      dispatch(
        updateHomePage({
          homePageId,
          homePageData: formDataToSend,
        })
      );
    } else {
      console.log('➕ Dispatching CREATE action...');
      dispatch(createHomePage(formDataToSend));
    }

    console.log('=== SUBMIT COMPLETED ===');
  };

  const handleCancel = () => {
    if (onClose) onClose();
  };

  const activeCities = cities.filter((city) => city.isActive !== false);
  const selectedCity = activeCities.find(
    (city) => city._id === formData.basicInfo.location
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div
        className="bg-white shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-xl font-semibold text-black">
            {editMode ? 'Edit Home Page' : 'Add New Home Page'}
          </h2>
          {loading && <span className="text-sm text-gray-500">Saving...</span>}
        </div>

        {/* Tabs */}
        <div className="border-b bg-white">
          <div className="flex px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                  activeTab === tab
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-black hover:text-black'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'Basic Info' && (
            <div className="space-y-6">
              {/* Page Title */}
              <div className="flex gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-black mb-2">
                    Page Title (H1) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter page title"
                    value={formData.basicInfo.pageTitle}
                    onChange={(e) =>
                      handleInputChange(
                        'basicInfo',
                        'pageTitle',
                        e.target.value
                      )
                    }
                    className="w-full px-4 py-2.5 border border-black focus:outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 text-sm"
                    disabled={loading}
                  />
                  <div className="text-right text-xs text-gray-500 mt-1">
                    {formData.basicInfo.pageTitle.length}/100
                  </div>
                </div>

                <div className="w-64">
                  <label className="block text-sm font-medium text-black mb-2">
                    Location
                  </label>
                  {citiesLoading ? (
                    <div className="w-full px-4 py-2.5 border border-black bg-gray-100 animate-pulse">
                      Loading cities...
                    </div>
                  ) : (
                    <select
                      value={formData.basicInfo.location}
                      onChange={(e) =>
                        handleInputChange(
                          'basicInfo',
                          'location',
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                      disabled={loading}
                    >
                      <option value="">Select location</option>
                      {activeCities.length === 0 ? (
                        <option value="" disabled>
                          No active cities found
                        </option>
                      ) : (
                        activeCities.map((city) => (
                          <option key={city._id} value={city._id}>
                            {city.cityName || city.name || 'Unnamed City'}
                          </option>
                        ))
                      )}
                    </select>
                  )}
                  {selectedCity && (
                    <div className="text-xs text-gray-500 mt-1">
                      Selected: {selectedCity.cityName}
                      {selectedCity.state && `, ${selectedCity.state}`}
                    </div>
                  )}
                </div>
              </div>

              {/* Banner Image Upload */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Banner Image
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerImageUpload}
                      className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                      disabled={loading}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Recommended size: 1920x600px, Max size: 5MB
                    </p>
                  </div>
                  {formData.basicInfo.bannerImage && (
                    <div className="relative w-24 h-16">
                      <img
                        src={formData.basicInfo.bannerImage}
                        alt="Banner Preview"
                        className="w-full h-full object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            basicInfo: {
                              ...prev.basicInfo,
                              bannerImage: '',
                              bannerImageFile: null,
                            },
                          }));
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Slug/URL */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Slug / URL
                </label>
                <input
                  type="text"
                  placeholder="/best-photographer-marathalli"
                  value={formData.basicInfo.slugUrl}
                  onChange={(e) =>
                    handleInputChange('basicInfo', 'slugUrl', e.target.value)
                  }
                  className="w-full px-4 py-2.5 border border-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={loading}
                />
              </div>

              {/* Description For H1 */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Description For H1
                </label>
                <textarea
                  value={formData.basicInfo.h1Description}
                  onChange={(e) =>
                    handleInputChange(
                      'basicInfo',
                      'h1Description',
                      e.target.value
                    )
                  }
                  rows={6}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={loading}
                />
                <div className="text-right text-xs text-gray-500 mt-1">
                  {formData.basicInfo.h1Description.length}/300
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-4">
                <label className="block text-sm font-medium text-black">
                  Status
                </label>
                <select
                  value={formData.basicInfo.status}
                  onChange={(e) =>
                    handleInputChange('basicInfo', 'status', e.target.value)
                  }
                  className="w-96 px-4 py-2 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                  disabled={loading}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'Content' && (
            <Content
              contentData={formData.content}
              onUpdate={handleContentUpdate}
              disabled={loading}
            />
          )}

          {activeTab === 'SEO' && (
            <Seo
              seoData={formData.seo}
              onUpdate={handleSeoUpdate}
              disabled={loading}
            />
          )}

          {activeTab === 'Blocks' && (
            <Blocks
              blocksData={formData.blocks}
              onUpdate={handleBlocksUpdate}
              disabled={loading}
            />
          )}

          {activeTab === 'Internal Links' && (
            <InternalLinks
              internalLinksData={formData.internalLinks}
              onUpdate={handleInternalLinksUpdate}
              disabled={loading}
            />
          )}

          {activeTab === 'Other Vendors' && (
            <OtherVendors
              otherVendorsData={formData.otherVendors}
              onUpdate={handleOtherVendorsUpdate}
              disabled={loading}
            />
          )}

          {activeTab === 'Reviews' && (
            <Reviews
              reviewsData={formData.reviews}
              onUpdate={(reviewsData) => {
                setFormData((prev) => ({
                  ...prev,
                  reviews: reviewsData,
                }));
              }}
              disabled={loading}
            />
          )}

          {activeTab === 'FAQs' && (
            <Faqs
              faqsData={formData.faqs}
              onUpdate={(faqsData) => {
                setFormData((prev) => ({
                  ...prev,
                  faqs: faqsData,
                }));
              }}
              disabled={loading}
            />
          )}

          {activeTab === 'Rating Schema' && (
            <RatingSchema
              ratingSchemaData={formData.ratingSchema}
              defaultType="LocalBusiness"
              onUpdate={(ratingSchemaData) => {
                setFormData((prev) => ({
                  ...prev,
                  ratingSchema: ratingSchemaData,
                }));
              }}
              disabled={loading}
            />
          )}

          {activeTab === 'Top Searches' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Top Searches (Seperate with Comma)
                </label>
                <textarea
                  value={formData.topSearches.join('\n')}
                  onChange={(e) => {
                    const searches = e.target.value
                      .split('\n')
                      .filter((s) => s.trim());
                    setFormData((prev) => ({
                      ...prev,
                      topSearches: searches,
                    }));
                  }}
                  rows={8}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={loading}
                  placeholder="Enter top searches, one per line"
                />
                <div className="text-right text-xs text-gray-500 mt-1">
                  {formData.topSearches.length} searches added
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4 flex justify-end gap-3">
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-6 py-2.5 border border-black font-medium text-black hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2.5 bg-gray-900 text-white font-medium hover:bg-gray-800 text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              'Saving...'
            ) : (
              <>
                {editMode ? 'Update Page' : 'Create Page'}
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
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddNewHomePage;
