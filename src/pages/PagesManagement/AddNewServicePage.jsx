// [ADMIN] phozt-admin/src/pages/PagesManagement/AddNewServicePage.jsx

import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import Content from '../../components/Page HomePage/ServiceContent';
import Seo from '../../components/Page HomePage/ServiceSeo';
import InternalLinks from '../../components/Page HomePage/ServiceInternalLinks';
import MainVendors from '../../components/Page HomePage/MainVendor';
import Reviews from '../../components/Page HomePage/ServiceReviews';
import Faqs from '../../components/Page HomePage/Faqs';
import RatingSchema from '../../components/Page HomePage/RatingSchema';
import ServicePricingPackages from '../../components/Page HomePage/ServicePricingPackages';
import {
  createServicePage,
  updateServicePage,
  clearServicePagesError,
  clearServicePagesSuccess,
  fetchServicePageById
} from '../../redux/servicePageSlice';
import ServiceSubServices from "../../components/ServiceSubServices";
import { fetchCities } from '../../redux/citiesSlice';
import { toast } from 'react-toastify';

const AddNewServicePage = ({ onClose, editMode = false, servicePageId = null }) => {
  const dispatch = useDispatch();

  const { loadingAction, error, success, message, currentServicePage } = useSelector((state) => state.servicepages);
  const { cities, loading: citiesLoading } = useSelector((state) => state.cities);
  const isSubmitting = loadingAction;

  const [activeTab, setActiveTab] = useState('Basic Info');
  const [formData, setFormData] = useState({
    basicInfo: {
      pageTitle: '',
      slugUrl: '',
      h1Description: '',
      location: '',
      status: 'Published',
      bannerImage: ''
    },
    content: {
      mainHeading: '',
      mainTitle: '',
      mainDescription: '',
      subDescription: '',
      sections: []
    },
    seo: {
      metaTitle: '',
      metaDescription: '',
      focusedKeyword: ''
    },
    internalLinks: {
      blockName: '',
      urls: [],
      linkBlocks: []
    },
    services: [], // ← selected SubService IDs, shown below Hero
    mainVendors: [],
    reviews: [],
    topSearches: [],
    faqs: [],
    ratingSchema: {
      enabled: true,
      schemaType: 'Service',
      itemName: '',
      description: '',
      ratingValue: '',
      reviewCount: '',
      bestRating: 5,
      worstRating: 1
    },
    pricingPackages: {
      sectionTitle: '',
      description: '',
      packages: []
    },
    eventPackages: {
      sectionTitle: '',
      description: '',
      packages: [],
    }, // Event Package cards (Tab 11 in schema — image 2 style cards)
  });

  const tabs = [
    'Basic Info',
    'Content',
    'SEO',
    'Internal Links',
    'Services',
    'Main Vendors',
    'Reviews',
    'Pricing Packages',
    'Event Packages',
    'FAQs',
    'Sub Services',
    'Rating Schema',
    'Top Searches'
  ];

  useEffect(() => {
    dispatch(fetchCities());
  }, [dispatch]);

  useEffect(() => {
    if (editMode && servicePageId) {
      if (!currentServicePage || currentServicePage._id !== servicePageId) {
        dispatch(fetchServicePageById(servicePageId));
      } else if (currentServicePage._id === servicePageId) {
        setFormData({
          basicInfo: {
            pageTitle: currentServicePage.basicInfo?.pageTitle || '',
            slugUrl: currentServicePage.basicInfo?.slugUrl || '',
            h1Description: currentServicePage.basicInfo?.h1Description || '',
            location: currentServicePage.basicInfo?.location || '',
            status: currentServicePage.basicInfo?.status || 'Published',
            bannerImage: currentServicePage.basicInfo?.bannerImage || ''
          },
          content: {
            mainHeading: currentServicePage.content?.mainHeading || '',
            mainTitle: currentServicePage.content?.mainTitle || '',
            mainDescription: currentServicePage.content?.mainDescription || '',
            subDescription: currentServicePage.content?.subDescription || '',
            sections: currentServicePage.content?.sections || []
          },
          seo: currentServicePage.seo || {
            metaTitle: '',
            metaDescription: '',
            focusedKeyword: ''
          },
          internalLinks: currentServicePage.internalLinks || {
            blockName: '',
            urls: [],
            linkBlocks: []
          },
          // services may arrive as populated SubService objects or plain ID
          // strings depending on the endpoint — normalize to an ID array.
          services: (currentServicePage.services || [])
            .map((s) => (typeof s === 'string' ? s : s?._id))
            .filter(Boolean),
          mainVendors: currentServicePage.otherVendors?.map(section => ({
            title: section.title || '',
            selectedService: section.selectedService || '',
            searchQuery: section.searchQuery || '',
            isMain: section.isMain || false,
            vendors: section.vendors?.map(vendor => ({
              studioName: vendor.studioName || '',
              studioDescription: vendor.studioDescription || '',
              eventLocation: vendor.eventLocation || '',
              rating: vendor.rating || '',
              pricing: vendor.pricing || '',
              area: vendor.area || '',
              vendorSlug: vendor.vendorSlug || '',
              services: Array.isArray(vendor.services) ? vendor.services : [],
              portfolioImages: vendor.portfolioImages || [],
              selected: vendor.selected || false,
              isPremium: vendor.isPremium || false,
              registeredVendor: vendor.registeredVendor || ''
            })) || []
          })) || [],
          reviews: currentServicePage.reviews || [],
          topSearches: currentServicePage.topSearches || [],
          faqs: currentServicePage.faqs || [],
          ratingSchema: currentServicePage.ratingSchema || {
            enabled: true,
            schemaType: 'Service',
            itemName: '',
            description: '',
            ratingValue: '',
            reviewCount: '',
            bestRating: 5,
            worstRating: 1
          },
          pricingPackages: currentServicePage.pricingPackages || {
            sectionTitle: '',
            description: '',
            packages: []
          },
          eventPackages: currentServicePage.eventPackages || {
            sectionTitle: '',
            description: '',
            packages: currentServicePage.packages || [], // fallback for old data
          },
        });
      }
    }
  }, [editMode, servicePageId, currentServicePage, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearServicePagesError());
    }

    if (success && message) {
      toast.success(message);
      dispatch(clearServicePagesSuccess());

      if (onClose) {
        setTimeout(() => onClose(), 1000);
      }
    }
  }, [error, success, message, dispatch, onClose]);

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleContentUpdate = useCallback((contentData) => {
    setFormData((prev) => {
      if (JSON.stringify(prev.content) === JSON.stringify(contentData)) {
        return prev;
      }

      return {
        ...prev,
        content: contentData,
      };
    });
  }, []);

  const handleSeoUpdate = useCallback((seoData) => {
    setFormData(prev => ({ ...prev, seo: seoData }));
  }, []);

  const handleInternalLinksUpdate = useCallback((internalLinksData) => {
    setFormData(prev => ({ ...prev, internalLinks: internalLinksData }));
  }, []);

  const handleServicesUpdate = useCallback((servicesData) => {
    setFormData(prev => ({ ...prev, services: servicesData }));
  }, []);

  const handleMainVendorsUpdate = useCallback((mainVendorsData) => {
    setFormData(prev => ({ ...prev, mainVendors: mainVendorsData }));
  }, []);

  // ---- Event Packages helpers (section title/description + package cards) ----

  const handleEventPackagesFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      eventPackages: {
        ...prev.eventPackages,
        [field]: value,
      },
    }));
  };

  const addEventPackageCard = () => {
    setFormData(prev => ({
      ...prev,
      eventPackages: {
        ...prev.eventPackages,
        packages: [
          ...prev.eventPackages.packages,
          {
            category: 'CORPORATE',
            icon: '',
            title: '',
            description: '',
            eventsCount: '195+ Events',
            durationRange: '30-90 Days',
            startingPrice: 'From 2.5L',
            includedServices: '',
            rating: 4.9,
            reviewCount: 230,
          },
        ],
      },
    }));
  };

  const updateEventPackageCard = (index, field, value) => {
    setFormData(prev => {
      const updated = [...prev.eventPackages.packages];
      updated[index] = { ...updated[index], [field]: value };
      return {
        ...prev,
        eventPackages: {
          ...prev.eventPackages,
          packages: updated,
        },
      };
    });
  };

  const removeEventPackageCard = (index) => {
    setFormData(prev => ({
      ...prev,
      eventPackages: {
        ...prev.eventPackages,
        packages: prev.eventPackages.packages.filter((_, i) => i !== index),
      },
    }));
  };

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

      setFormData(prev => ({
        ...prev,
        basicInfo: {
          ...prev.basicInfo,
          bannerImage: previewUrl,
          bannerImageFile: file
        }
      }));

      toast.success('Banner image ready for upload');
    } catch (error) {
      toast.error('Failed to process banner image');
      console.error('Banner upload error:', error);
    }
  };

  const handleSubmit = () => {
    if (!formData.basicInfo.pageTitle.trim()) {
      toast.error('Page title is required');
      return;
    }

    const formDataToSend = new FormData();

    const otherVendorsWithoutFiles = formData.mainVendors.map((section) => ({
      title: section.title || '',
      selectedService: section.selectedService || '',
      searchQuery: section.searchQuery || '',
      isMain: section.isMain || false,
      vendors: section.vendors ? section.vendors.map((vendor) => {
        const existingUrls = (vendor.portfolioImages || []).filter(
          img => typeof img === 'string' && (img.startsWith('http') || img.startsWith('data:'))
        );

        return {
          studioName: vendor.studioName || '',
          studioDescription: vendor.studioDescription || '',
          eventLocation: vendor.eventLocation || '',
          rating: vendor.rating || '',
          pricing: vendor.pricing || '',
          area: vendor.area || '',
          vendorSlug: vendor.vendorSlug || '',
          services: Array.isArray(vendor.services) ? vendor.services : [],
          isPremium: vendor.isPremium || false,
          registeredVendor: vendor.registeredVendor || '',
          portfolioImages: existingUrls,
          selected: vendor.selected || false
        };
      }) : []
    }));

    // convert includedServices from comma-string to array before sending
    const packagesWithArrays = formData.eventPackages.packages.map(pkg => ({
      ...pkg,
      includedServices: Array.isArray(pkg.includedServices)
        ? pkg.includedServices
        : (pkg.includedServices || "")
            .split(",")
            .map(s => s.trim())
            .filter(Boolean),
    }));

    const dataToSend = {
      basicInfo: {
        pageTitle: formData.basicInfo.pageTitle?.trim() || '',
        slugUrl: formData.basicInfo.slugUrl?.trim() || '',
        h1Description: formData.basicInfo.h1Description?.trim() || '',
        status: formData.basicInfo.status || 'Published',
        location: formData.basicInfo.location || '',
        bannerImage: formData.basicInfo.bannerImageFile ? '' : formData.basicInfo.bannerImage
      },
      content: {
        mainHeading: formData.content.mainHeading || '',
        mainTitle: formData.content.mainTitle || '',
        mainDescription: formData.content.mainDescription || '',
        subDescription: formData.content.subDescription || '',
        sections: (formData.content.sections || []).map(({ tempKey, _id, ...rest }) => {
          const isValidObjectId = typeof _id === 'string' && /^[a-f\d]{24}$/i.test(_id);
          return isValidObjectId ? { _id, ...rest } : rest;
        }),
      },
      seo: formData.seo,
      internalLinks: formData.internalLinks,
      services: formData.services, // ← array of selected SubService _ids
      otherVendors: otherVendorsWithoutFiles,
      reviews: formData.reviews,
      topSearches: formData.topSearches,
      faqs: formData.faqs,
      ratingSchema: formData.ratingSchema,
      pricingPackages: formData.pricingPackages,
      eventPackages: {
        sectionTitle: formData.eventPackages.sectionTitle,
        description: formData.eventPackages.description,
        packages: packagesWithArrays,
      },
    };

    console.log('Data being sent to server:', dataToSend);

    formDataToSend.append('data', JSON.stringify(dataToSend));

    if (formData.basicInfo.bannerImageFile) {
      formDataToSend.append('bannerImage', formData.basicInfo.bannerImageFile);
    }

    formData.mainVendors.forEach((section, sectionIndex) => {
      if (section.vendors && Array.isArray(section.vendors)) {
        section.vendors.forEach((vendor, vendorIndex) => {
          if (vendor.portfolioImages && Array.isArray(vendor.portfolioImages)) {
            const portfolioFiles = vendor.portfolioImages.filter(img => img instanceof File);

            portfolioFiles.forEach((file, fileIndex) => {
              formDataToSend.append(`otherVendor${sectionIndex}_vendor${vendorIndex}_portfolio${fileIndex}`, file);
            });
          }
        });
      }
    });

    if (editMode && servicePageId) {
      dispatch(updateServicePage({
        servicePageId,
        servicePageData: formDataToSend
      }));
    } else {
      dispatch(createServicePage(formDataToSend));
    }
  };

  const handleCancel = () => {
    if (onClose) onClose();
  };

  const activeCities = cities.filter(city => city.isActive !== false);
  const selectedCity = activeCities.find(city => city._id === formData.basicInfo.location);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div
        className="bg-white shadow-xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 sm:px-6 py-4">
          <h2 className="text-lg sm:text-xl font-semibold text-black">
            {editMode ? 'Edit Service Page' : 'Add New Service Page'}
          </h2>
          {isSubmitting && (
            <span className="text-sm text-gray-500">Saving...</span>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b bg-white">
          <div className="flex px-4 sm:px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 sm:px-4 py-3 text-sm font-medium whitespace-nowrap ${activeTab === tab
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-black hover:text-black'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable form area — EVERY tab panel lives inside this single div */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'Basic Info' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-black mb-2">
                    Page Title (H1) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter page title"
                    value={formData.basicInfo.pageTitle}
                    onChange={(e) => handleInputChange('basicInfo', 'pageTitle', e.target.value)}
                    className="w-full px-4 py-2.5 border border-black focus:outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 text-sm"
                    disabled={isSubmitting}
                  />
                  <div className="text-right text-xs text-gray-500 mt-1">
                    {formData.basicInfo.pageTitle.length}/100
                  </div>
                </div>

                <div className="w-full sm:w-64">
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
                      onChange={(e) => handleInputChange('basicInfo', 'location', e.target.value)}
                      className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                      disabled={isSubmitting}
                    >
                      <option value="">Select location</option>
                      {activeCities.length === 0 ? (
                        <option value="" disabled>No active cities found</option>
                      ) : (
                        activeCities.map((city) => (
                          <option key={city._id} value={city._id}>
                            {city.cityName || city.name || 'Unnamed City'}
                          </option>
                        ))
                      )}
                    </select>
                  )}
                  {!citiesLoading && activeCities.length === 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      No active cities found. Please add cities in the admin panel.
                    </p>
                  )}
                  {selectedCity && (
                    <div className="text-xs text-gray-500 mt-1">
                      Selected: {selectedCity.cityName}
                      {selectedCity.state && `, ${selectedCity.state}`}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Banner Image
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 w-full">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerImageUpload}
                      className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                      disabled={isSubmitting}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Recommended size: 1920x600px, Max size: 5MB
                    </p>
                  </div>
                  {formData.basicInfo.bannerImage && (
                    <div className="relative w-24 h-16 flex-shrink-0">
                      <img
                        src={formData.basicInfo.bannerImage}
                        alt="Banner Preview"
                        className="w-full h-full object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            basicInfo: {
                              ...prev.basicInfo,
                              bannerImage: '',
                              bannerImageFile: null
                            }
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

              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-black mb-2">
                    Slug / URL
                  </label>
                  <input
                    type="text"
                    placeholder="/best-photographer-marathalli"
                    value={formData.basicInfo.slugUrl}
                    onChange={(e) => handleInputChange('basicInfo', 'slugUrl', e.target.value)}
                    className="w-full px-4 py-2.5 border border-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    disabled={isSubmitting}
                  />
                  {selectedCity && formData.basicInfo.slugUrl && (
                    <div className="text-xs text-gray-500 mt-1 break-all">
                      Service Page URL: /api/pages/service/slug/{formData.basicInfo.slugUrl}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Description For H1
                </label>
                <textarea
                  value={formData.basicInfo.h1Description}
                  onChange={(e) => handleInputChange('basicInfo', 'h1Description', e.target.value)}
                  rows={6}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />
                <div className="text-right text-xs text-gray-500 mt-1">
                  {formData.basicInfo.h1Description.length}/300
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full">
                <label className="block text-sm font-medium text-black">
                  Status
                </label>
                <select
                  value={formData.basicInfo.status}
                  onChange={(e) => handleInputChange('basicInfo', 'status', e.target.value)}
                  className="w-full sm:w-96 px-4 py-2 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                  disabled={isSubmitting}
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
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'SEO' && (
            <Seo
              seoData={formData.seo}
              onUpdate={handleSeoUpdate}
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'Internal Links' && (
            <InternalLinks
              internalLinksData={formData.internalLinks}
              onUpdate={handleInternalLinksUpdate}
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'Services' && (
            <ServiceSubServices
              servicesData={formData.services}
              onUpdate={handleServicesUpdate}
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'Main Vendors' && (
            <MainVendors
              otherVendorsData={formData.mainVendors}
              onUpdate={handleMainVendorsUpdate}
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'Reviews' && (
            <Reviews
              reviewsData={formData.reviews}
              onUpdate={(reviewsData) => {
                setFormData(prev => ({ ...prev, reviews: reviewsData }));
              }}
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'Pricing Packages' && (
            <ServicePricingPackages
              pricingPackagesData={formData.pricingPackages}
              onUpdate={(pricingPackagesData) => {
                setFormData(prev => ({ ...prev, pricingPackages: pricingPackagesData }));
              }}
              disabled={isSubmitting}
            />
          )}

          {/* Event Packages — section title/description + image-2-style stat cards, saved to ServicePage.eventPackages */}
          {activeTab === 'Event Packages' && (
            <div className="space-y-6">

              {/* Event Packages Section Content */}
              <div className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4">
                <h3 className="text-lg font-semibold text-black">
                  Event Packages Section
                </h3>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Section Title
                  </label>
                  <input
                    type="text"
                    value={formData.eventPackages.sectionTitle}
                    onChange={(e) => handleEventPackagesFieldChange('sectionTitle', e.target.value)}
                    placeholder="Find the Perfect Event Planning Solution"
                    className="w-full px-4 py-2 border border-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Section Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.eventPackages.description}
                    onChange={(e) => handleEventPackagesFieldChange('description', e.target.value)}
                    placeholder="Whether you're planning a wedding, birthday celebration, corporate conference..."
                    className="w-full px-4 py-2 border border-black text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Event Package Cards */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h3 className="text-lg font-semibold text-black">
                  Event Package Cards
                </h3>

                <button
                  type="button"
                  onClick={addEventPackageCard}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 w-full sm:w-auto"
                  disabled={isSubmitting}
                >
                  + Add Package Card
                </button>
              </div>

              {formData.eventPackages.packages.length === 0 && (
                <p className="text-sm text-gray-500">No package cards added yet.</p>
              )}

              {formData.eventPackages.packages.map((pkg, index) => (
                <div key={index} className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4 relative">
                  <button
                    type="button"
                    onClick={() => removeEventPackageCard(index)}
                    className="absolute top-3 right-3 text-red-500 text-sm hover:underline"
                    disabled={isSubmitting}
                  >
                    Remove
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Category Badge</label>
                      <input
                        type="text"
                        placeholder="CORPORATE or WEDDING"
                        value={pkg.category}
                        onChange={(e) => updateEventPackageCard(index, 'category', e.target.value)}
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Card Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Product Launch Events"
                        value={pkg.title}
                        onChange={(e) => updateEventPackageCard(index, 'title', e.target.value)}
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea
                      value={pkg.description}
                      onChange={(e) => updateEventPackageCard(index, 'description', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-black text-sm resize-none"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="195+ Events"
                      value={pkg.eventsCount}
                      onChange={(e) => updateEventPackageCard(index, 'eventsCount', e.target.value)}
                      className="border border-black p-2 text-sm"
                      disabled={isSubmitting}
                    />
                    <input
                      type="text"
                      placeholder="30-90 Days"
                      value={pkg.durationRange}
                      onChange={(e) => updateEventPackageCard(index, 'durationRange', e.target.value)}
                      className="border border-black p-2 text-sm"
                      disabled={isSubmitting}
                    />
                    <input
                      type="text"
                      placeholder="From 2.5L"
                      value={pkg.startingPrice}
                      onChange={(e) => updateEventPackageCard(index, 'startingPrice', e.target.value)}
                      className="border border-black p-2 text-sm"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Included Services (comma separated)
                    </label>
                    <input
                      type="text"
                      placeholder="Photography, Decoration, Catering, AV Systems"
                      value={
                        Array.isArray(pkg.includedServices)
                          ? pkg.includedServices.join(', ')
                          : pkg.includedServices
                      }
                      onChange={(e) => updateEventPackageCard(index, 'includedServices', e.target.value)}
                      className="w-full px-3 py-2 border border-black text-sm"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Rating</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={pkg.rating}
                        onChange={(e) => updateEventPackageCard(index, 'rating', parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Review Count</label>
                      <input
                        type="number"
                        min="0"
                        value={pkg.reviewCount}
                        onChange={(e) => updateEventPackageCard(index, 'reviewCount', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'FAQs' && (
            <Faqs
              faqsData={formData.faqs}
              onUpdate={(faqsData) => {
                setFormData(prev => ({ ...prev, faqs: faqsData }));
              }}
              disabled={isSubmitting}
            />
          )}

          {activeTab === 'Rating Schema' && (
            <RatingSchema
              ratingSchemaData={formData.ratingSchema}
              defaultType="Service"
              onUpdate={(ratingSchemaData) => {
                setFormData(prev => ({ ...prev, ratingSchema: ratingSchemaData }));
              }}
              disabled={isSubmitting}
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
                    const searches = e.target.value.split('\n').filter(s => s.trim());
                    setFormData(prev => ({ ...prev, topSearches: searches }));
                  }}
                  rows={8}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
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
        <div className="border-t px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-end gap-3">
          <button
            onClick={handleCancel}
            disabled={isSubmitting}
            className="px-6 py-2.5 border border-black font-medium text-black hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-gray-900 text-white font-medium hover:bg-gray-800 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {editMode ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                {editMode ? 'Update Service Page' : 'Create Service Page'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddNewServicePage;