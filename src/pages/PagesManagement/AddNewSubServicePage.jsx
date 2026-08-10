// [ADMIN]
// phozt-admin/src/pages/PagesManagement/AddNewSubServicePage.jsx

import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

// =========================================================
// SAME SHARED COMPONENTS USED BY AddNewServicePage.jsx
// (re-used here so Sub Service pages are edited/rendered with
// the exact same design, fields and data-shape as Service pages)
// =========================================================
import Content from "../../components/Page HomePage/ServiceContent";
import Seo from "../../components/Page HomePage/ServiceSeo";
import InternalLinks from "../../components/Page HomePage/ServiceInternalLinks";
import MainVendors from "../../components/Page HomePage/MainVendor";
import Reviews from "../../components/Page HomePage/ServiceReviews";
import Faqs from "../../components/Page HomePage/Faqs";
import RatingSchema from "../../components/Page HomePage/RatingSchema";
import ServicePricingPackages from "../../components/Page HomePage/ServicePricingPackages";

import {
  createSubService,
  updateSubService,
  clearSubServiceError as clearError,
  clearSubServiceSuccess as clearSuccess,
} from "../../redux/subServiceSlice";

const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const AddNewSubServicePage = ({ onClose, editMode = false, subServiceId = null }) => {
  const dispatch = useDispatch();

  const {
    subServices = [],
    loading,
    error,
    success,
  } = useSelector((state) => state.subServices || {});

  const isSubmitting = loading;

  const existing = editMode
    ? subServices.find((s) => s._id === subServiceId)
    : null;

  // =========================================================
  // ACTIVE TAB
  // =========================================================

  // NOTE: "Event Packages" and "Services" tabs from the Service
  // Page form are intentionally NOT included here — everything
  // else mirrors AddNewServicePage.jsx's tabs/design 1:1.
  // "Gallery" is kept because it is unique to Sub Service pages.
  const [activeTab, setActiveTab] = useState("Basic Info");

  const tabs = [
    "Basic Info",
    "Content",
    "Gallery",
    "SEO",
    "Internal Links",
    "Main Vendors",
    "Reviews",
    "Pricing Packages",
    "FAQs",
    "Rating Schema",
    "Top Searches",
  ];

  // =========================================================
  // FORM DATA
  // =========================================================

  // Card fields (category, eventCount, duration, startingPrice,
  // includedServices, rating, buttonTitle, buttonUrl, image) are
  // kept in state — not rendered anywhere in this form — purely so
  // submitting never blanks out the existing card. The card itself
  // is managed elsewhere (storefront card UI).
  const buildFormData = (src) => ({
    title: src?.title || "",
    category: src?.category || "GENERAL",
    description: src?.description || "",
    eventCount: src?.eventCount || "",
    duration: src?.duration || "",
    startingPrice: src?.startingPrice || "",
    includedServices: (src?.includedServices || []).join(", "),
    ratingValue: src?.rating?.value ?? "",
    ratingReviews: src?.rating?.reviews ?? "",
    buttonTitle: src?.buttonTitle || "Explore Packages",
    buttonUrl: src?.buttonUrl || "",
    active: src?.active ?? true,

    // card image — kept in state (not rendered) so submit doesn't blank it
    image: src?.image || "",
    imageFile: null,

    basicInfo: {
      slugUrl: src?.basicInfo?.slugUrl || "",
      h1Description: src?.basicInfo?.h1Description || "",
      status: src?.basicInfo?.status || "Draft",
      bannerImage: src?.basicInfo?.bannerImage || "",
      bannerImageFile: null,
    },

    content: {
      mainHeading: src?.content?.mainHeading || "",
      mainTitle: src?.content?.mainTitle || "",
      mainDescription: src?.content?.mainDescription || "",
      subDescription: src?.content?.subDescription || "",
      sections: src?.content?.sections || [],
    },

    seo: src?.seo || {
      metaTitle: "",
      metaDescription: "",
      focusedKeyword: "",
    },

    // Same shape as AddNewServicePage.jsx's internalLinks
    // (blockName + urls + linkBlocks) so the shared
    // <InternalLinks /> component behaves identically here.
    internalLinks: src?.internalLinks || {
      blockName: "",
      urls: [],
      linkBlocks: [],
    },

    // Same shape as AddNewServicePage.jsx's mainVendors
    // (otherVendors on the saved record).
    mainVendors:
      src?.otherVendors?.map((section) => ({
        title: section.title || "",
        selectedService: section.selectedService || "",
        searchQuery: section.searchQuery || "",
        isMain: section.isMain || false,
        vendors:
          section.vendors?.map((vendor) => ({
            studioName: vendor.studioName || "",
            studioDescription: vendor.studioDescription || "",
            eventLocation: vendor.eventLocation || "",
            rating: vendor.rating || "",
            pricing: vendor.pricing || "",
            area: vendor.area || "",
            vendorSlug: vendor.vendorSlug || "",
            services: Array.isArray(vendor.services) ? vendor.services : [],
            portfolioImages: vendor.portfolioImages || [],
            selected: vendor.selected || false,
            isPremium: vendor.isPremium || false,
            registeredVendor: vendor.registeredVendor || "",
          })) || [],
      })) || [],

    reviews: src?.reviews || [],

    topSearches: src?.topSearches || [],

    faqs: src?.faqs || [],

    ratingSchema: src?.ratingSchema || {
      enabled: true,
      schemaType: "Service",
      itemName: "",
      description: "",
      ratingValue: "",
      reviewCount: "",
      bestRating: 5,
      worstRating: 1,
    },

    pricingPackages: src?.pricingPackages || {
      sectionTitle: "",
      description: "",
      packages: [],
    },
  });

  const [formData, setFormData] = useState(buildFormData(existing));

  // Gallery — kept separate since it mixes existing URLs + new File objects
  const [galleryItems, setGalleryItems] = useState(
    (existing?.gallery?.images || []).map((img, i) => ({
      id: `existing-${i}`,
      url: img.url,
      caption: img.caption || "",
      file: null,
    }))
  );
  const [gallerySectionTitle, setGallerySectionTitle] = useState(
    existing?.gallery?.sectionTitle || "Gallery"
  );

  // =========================================================
  // SUCCESS / ERROR
  // =========================================================

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (success) {
      toast.success(editMode ? "Sub service updated" : "Sub service created");
      dispatch(clearSuccess());
      onClose && onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  // =========================================================
  // RE-SYNC formData WHEN `existing` LOADS/CHANGES
  //
  // FIX: formData was previously initialized ONLY from the
  // useState(...) call above, which runs exactly once on the
  // component's first render. If this modal opens in edit mode
  // before `subServices` has finished loading into Redux (very
  // common — e.g. modal opens right as the page mounts, or right
  // after clicking "Edit" before the store has synced), `existing`
  // is `undefined` at that first render and every nested field
  // (content, gallery, pricingPackages, etc.) silently initializes
  // as empty — with nothing to catch it up later. Saving from that
  // state then overwrites the real record with blanks.
  //
  // This effect re-populates formData/galleryItems/gallerySectionTitle
  // any time `existing` becomes available or changes, so the form
  // always reflects the actual saved record before the user edits it.
  // =========================================================

  useEffect(() => {
    if (!editMode || !existing) return;

    setFormData(buildFormData(existing));

    setGalleryItems(
      (existing?.gallery?.images || []).map((img, i) => ({
        id: `existing-${i}`,
        url: img.url,
        caption: img.caption || "",
        file: null,
      }))
    );
    setGallerySectionTitle(existing?.gallery?.sectionTitle || "Gallery");

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing]);

  // =========================================================
  // GENERIC INPUT HANDLER (same pattern as AddNewServicePage.jsx)
  // =========================================================

  const handleInputChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const setField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  // =========================================================
  // CONTENT
  // =========================================================

  const handleContentUpdate = useCallback((contentData) => {
    setFormData((prev) => {
      if (JSON.stringify(prev.content) === JSON.stringify(contentData)) {
        return prev;
      }
      return { ...prev, content: contentData };
    });
  }, []);

  // =========================================================
  // SEO
  // =========================================================

  const handleSeoUpdate = useCallback((seoData) => {
    setFormData((prev) => ({ ...prev, seo: seoData }));
  }, []);

  // =========================================================
  // INTERNAL LINKS
  // =========================================================

  const handleInternalLinksUpdate = useCallback((internalLinksData) => {
    setFormData((prev) => ({ ...prev, internalLinks: internalLinksData }));
  }, []);

  // =========================================================
  // MAIN VENDORS
  // =========================================================

  const handleMainVendorsUpdate = useCallback((mainVendorsData) => {
    setFormData((prev) => ({ ...prev, mainVendors: mainVendorsData }));
  }, []);

  // =========================================================
  // BANNER IMAGE (detail page)
  // =========================================================

  const handleBannerUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please upload a valid image file (JPEG, PNG, GIF, WEBP)");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image size should be less than 5MB");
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

      toast.success("Banner image ready for upload");
    } catch (uploadError) {
      toast.error("Failed to process banner image");
      console.error("Banner upload error:", uploadError);
    }
  };

  // =========================================================
  // GALLERY
  // =========================================================

  const handleGalleryFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    const valid = [];
    for (const file of files) {
      if (!VALID_IMAGE_TYPES.includes(file.type)) {
        toast.error(`"${file.name}" is not a valid image type`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`"${file.name}" exceeds 5MB`);
        continue;
      }
      valid.push({
        id: `new-${Date.now()}-${file.name}`,
        url: URL.createObjectURL(file),
        caption: "",
        file,
      });
    }
    if (valid.length) setGalleryItems((prev) => [...prev, ...valid]);
    e.target.value = "";
  };

  const updateGalleryCaption = (id, caption) => {
    setGalleryItems((prev) =>
      prev.map((img) => (img.id === id ? { ...img, caption } : img))
    );
  };

  const removeGalleryItem = (id) => {
    setGalleryItems((prev) => prev.filter((img) => img.id !== id));
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      toast.error("Page title is required");
      setActiveTab("Basic Info");
      return;
    }

    const existingGalleryImages = galleryItems
      .filter((img) => !img.file)
      .map((img) => ({ url: img.url, caption: img.caption }));

    const newGalleryFiles = galleryItems.filter((img) => img.file);

    // =======================================================
    // MAIN VENDORS (same normalization as AddNewServicePage.jsx)
    // =======================================================

    const otherVendorsWithoutFiles = formData.mainVendors.map((section) => ({
      title: section.title || "",
      selectedService: section.selectedService || "",
      searchQuery: section.searchQuery || "",
      isMain: section.isMain || false,
      vendors: Array.isArray(section.vendors)
        ? section.vendors.map((vendor) => {
            const existingUrls = (vendor.portfolioImages || []).filter(
              (img) =>
                typeof img === "string" &&
                (img.startsWith("http") || img.startsWith("data:"))
            );

            return {
              studioName: vendor.studioName || "",
              studioDescription: vendor.studioDescription || "",
              eventLocation: vendor.eventLocation || "",
              rating: vendor.rating || "",
              pricing: vendor.pricing || "",
              area: vendor.area || "",
              vendorSlug: vendor.vendorSlug || "",
              services: Array.isArray(vendor.services) ? vendor.services : [],
              isPremium: vendor.isPremium || false,
              registeredVendor: vendor.registeredVendor || "",
              portfolioImages: existingUrls,
              selected: vendor.selected || false,
            };
          })
        : [],
    }));

    // =======================================================
    // CONTENT SECTIONS (same normalization as AddNewServicePage.jsx)
    // =======================================================

    const normalizedSections = (formData.content.sections || []).map(
      ({ tempKey, _id, ...rest }) => {
        const isValidObjectId =
          typeof _id === "string" && /^[a-f\d]{24}$/i.test(_id);

        return isValidObjectId ? { _id, ...rest } : rest;
      }
    );

    const dataToSend = {
      title: formData.title.trim(),
      category: formData.category,
      description: formData.description,
      eventCount: formData.eventCount,
      duration: formData.duration,
      startingPrice: formData.startingPrice,
      includedServices: formData.includedServices
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      rating: {
        value: formData.ratingValue === "" ? 0 : Number(formData.ratingValue),
        reviews: formData.ratingReviews === "" ? 0 : Number(formData.ratingReviews),
      },
      buttonTitle: formData.buttonTitle,
      buttonUrl: formData.buttonUrl,
      active: formData.active,
      image: formData.imageFile ? "" : formData.image || "",

      basicInfo: {
        slugUrl: formData.basicInfo.slugUrl.trim(),
        h1Description: formData.basicInfo.h1Description,
        status: formData.basicInfo.status,
        bannerImage: formData.basicInfo.bannerImageFile
          ? ""
          : formData.basicInfo.bannerImage || "",
      },

      content: {
        mainHeading: formData.content.mainHeading || "",
        mainTitle: formData.content.mainTitle || "",
        mainDescription: formData.content.mainDescription || "",
        subDescription: formData.content.subDescription || "",
        sections: normalizedSections,
      },

      gallery: {
        sectionTitle: gallerySectionTitle,
        images: existingGalleryImages, // new files appended by backend after upload
      },

      seo: formData.seo,
      internalLinks: formData.internalLinks,
      otherVendors: otherVendorsWithoutFiles,
      reviews: formData.reviews,
      topSearches: formData.topSearches,
      pricingPackages: formData.pricingPackages,
      faqs: formData.faqs,
      ratingSchema: formData.ratingSchema,
    };

    const formDataToSend = new FormData();
    formDataToSend.append("data", JSON.stringify(dataToSend));

    if (formData.imageFile) {
      formDataToSend.append("image", formData.imageFile);
    }
    if (formData.basicInfo.bannerImageFile) {
      formDataToSend.append("bannerImage", formData.basicInfo.bannerImageFile);
    }
    newGalleryFiles.forEach((img, i) => {
      formDataToSend.append(`galleryImage${i}`, img.file);
      // caption travels alongside so the backend can match it up
      formDataToSend.append(`galleryCaption${i}`, img.caption || "");
    });

    // =======================================================
    // PORTFOLIO FILES (same pattern as AddNewServicePage.jsx)
    // =======================================================

    formData.mainVendors.forEach((section, sectionIndex) => {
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
            });
          }
        });
      }
    });

    if (editMode) {
      dispatch(updateSubService({ id: subServiceId, formData: formDataToSend }));
    } else {
      dispatch(createSubService(formDataToSend));
    }
  };

  const handleCancel = () => onClose && onClose();

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4 sm:p-6">
      <div
        className="bg-white shadow-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="border-b px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-black">
              {editMode ? "Edit Sub Service" : "Add New Sub Service"}
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              {formData.basicInfo.slugUrl
                ? `Detail page — /${formData.basicInfo.slugUrl.replace(/^\//, "")}`
                : "Card only — add a slug to publish a detail page"}
            </p>
          </div>

          {isSubmitting && <div className="text-sm text-gray-500">Saving...</div>}
        </div>

        {/* ================================================== */}
        {/* TABS */}
        {/* ================================================== */}

        <div className="border-b bg-white">
          <div className="flex px-4 sm:px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 sm:px-4 py-3 text-sm font-medium whitespace-nowrap ${
                  activeTab === tab
                    ? "text-purple-600 border-b-2 border-purple-600"
                    : "text-black hover:text-black"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* ================================================== */}
        {/* SCROLLABLE FORM */}
        {/* ================================================== */}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* ================================================= */}
          {/* BASIC INFO */}
          {/* ================================================= */}

          {activeTab === "Basic Info" && (
            <div className="space-y-6">
              {/* PAGE TITLE */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Page Title (H1)
                  <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  placeholder="Enter page title"
                  value={formData.title}
                  onChange={(e) => setField("title", e.target.value)}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={isSubmitting}
                />

                <div className="text-right text-xs text-gray-500 mt-1">
                  {formData.title.length}/100
                </div>
              </div>

              {/* SHORT DESCRIPTION */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Short Description
                  <span className="text-gray-400 text-xs ml-1">
                    (used on the card)
                  </span>
                </label>

                <textarea
                  value={formData.description}
                  onChange={(e) => setField("description", e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />
              </div>

              {/* ================================================= */}
              {/* BANNER IMAGE */}
              {/* ================================================= */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Banner Image
                </label>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 w-full">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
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
                          setFormData((prev) => ({
                            ...prev,
                            basicInfo: {
                              ...prev.basicInfo,
                              bannerImage: "",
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

              {/* ================================================= */}
              {/* SLUG */}
              {/* ================================================= */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Slug / URL
                </label>

                <input
                  type="text"
                  placeholder="/wedding-photography"
                  value={formData.basicInfo.slugUrl}
                  onChange={(e) =>
                    handleInputChange("basicInfo", "slugUrl", e.target.value)
                  }
                  className="w-full px-4 py-2.5 border border-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={isSubmitting}
                />

                {formData.basicInfo.slugUrl && (
                  <div className="text-xs text-gray-500 mt-1 break-all">
                    Frontend URL: /
                    {formData.basicInfo.slugUrl.replace(/^\//, "")}
                  </div>
                )}
              </div>

              {/* ================================================= */}
              {/* H1 DESCRIPTION */}
              {/* ================================================= */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Description For H1
                </label>

                <textarea
                  value={formData.basicInfo.h1Description}
                  onChange={(e) =>
                    handleInputChange("basicInfo", "h1Description", e.target.value)
                  }
                  rows={6}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />

                <div className="text-right text-xs text-gray-500 mt-1">
                  {formData.basicInfo.h1Description.length}/300
                </div>
              </div>

              {/* ================================================= */}
              {/* STATUS */}
              {/* ================================================= */}

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full">
                <label className="block text-sm font-medium text-black">
                  Status
                </label>

                <select
                  value={formData.basicInfo.status}
                  onChange={(e) =>
                    handleInputChange("basicInfo", "status", e.target.value)
                  }
                  className="w-full sm:w-96 px-4 py-2 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                  disabled={isSubmitting}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* ================================================= */}
              {/* ACTIVE (shown on site) */}
              {/* ================================================= */}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setField("active", e.target.checked)}
                  disabled={isSubmitting}
                />
                <label htmlFor="active" className="text-sm font-medium text-black">
                  Active (shown on site)
                </label>
              </div>
            </div>
          )}

          {/* ================================================= */}
          {/* CONTENT */}
          {/* ================================================= */}

          {activeTab === "Content" && (
            <Content
              contentData={formData.content}
              onUpdate={handleContentUpdate}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* GALLERY (unique to Sub Service pages) */}
          {/* ================================================= */}

          {activeTab === "Gallery" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Gallery Section Title
                </label>
                <input
                  type="text"
                  value={gallerySectionTitle}
                  onChange={(e) => setGallerySectionTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Upload Images
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryFilesChange}
                  disabled={isSubmitting}
                  className="text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                />
                <p className="text-xs text-gray-500 mt-1">
                  You can select multiple images. Max 5MB each.
                </p>
              </div>

              {galleryItems.length === 0 && (
                <p className="text-sm text-gray-500">No gallery images added yet.</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {galleryItems.map((img) => (
                  <div
                    key={img.id}
                    className="border border-gray-300 rounded-xl p-3 flex gap-3 relative"
                  >
                    <img
                      src={img.url}
                      alt="Gallery item"
                      className="w-20 h-20 object-cover rounded border flex-shrink-0"
                    />
                    <div className="flex-1">
                      <label className="block text-xs font-medium mb-1">Caption</label>
                      <input
                        type="text"
                        value={img.caption}
                        onChange={(e) => updateGalleryCaption(img.id, e.target.value)}
                        className="w-full px-2 py-1.5 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(img.id)}
                      disabled={isSubmitting}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================= */}
          {/* SEO */}
          {/* ================================================= */}

          {activeTab === "SEO" && (
            <Seo
              seoData={formData.seo}
              onUpdate={handleSeoUpdate}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* INTERNAL LINKS */}
          {/* ================================================= */}

          {activeTab === "Internal Links" && (
            <InternalLinks
              internalLinksData={formData.internalLinks}
              onUpdate={handleInternalLinksUpdate}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* MAIN VENDORS */}
          {/* ================================================= */}

          {activeTab === "Main Vendors" && (
            <MainVendors
              otherVendorsData={formData.mainVendors}
              onUpdate={handleMainVendorsUpdate}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* REVIEWS */}
          {/* ================================================= */}

          {activeTab === "Reviews" && (
            <Reviews
              reviewsData={formData.reviews}
              onUpdate={(reviewsData) => {
                setFormData((prev) => ({ ...prev, reviews: reviewsData }));
              }}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* PRICING PACKAGES */}
          {/* ================================================= */}

          {activeTab === "Pricing Packages" && (
            <ServicePricingPackages
              pricingPackagesData={formData.pricingPackages}
              onUpdate={(pricingPackagesData) => {
                setFormData((prev) => ({
                  ...prev,
                  pricingPackages: pricingPackagesData,
                }));
              }}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* FAQS */}
          {/* ================================================= */}

          {activeTab === "FAQs" && (
            <Faqs
              faqsData={formData.faqs}
              onUpdate={(faqsData) => {
                setFormData((prev) => ({ ...prev, faqs: faqsData }));
              }}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* RATING SCHEMA */}
          {/* ================================================= */}

          {activeTab === "Rating Schema" && (
            <RatingSchema
              ratingSchemaData={formData.ratingSchema}
              defaultType="Service"
              onUpdate={(ratingSchemaData) => {
                setFormData((prev) => ({ ...prev, ratingSchema: ratingSchemaData }));
              }}
              disabled={isSubmitting}
            />
          )}

          {/* ================================================= */}
          {/* TOP SEARCHES */}
          {/* ================================================= */}

          {activeTab === "Top Searches" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Top Searches (Separate with Comma)
                </label>

                <textarea
                  value={formData.topSearches.join("\n")}
                  onChange={(e) => {
                    const searches = e.target.value
                      .split("\n")
                      .map((item) => item.trim())
                      .filter(Boolean);

                    setFormData((prev) => ({ ...prev, topSearches: searches }));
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

        {/* ================================================== */}
        {/* FOOTER */}
        {/* ================================================== */}

        <div className="border-t px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-end gap-3">
          {/* CANCEL */}

          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="px-6 py-2.5 border border-black font-medium text-black hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          {/* SUBMIT */}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-gray-900 text-white font-medium hover:bg-gray-800 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                {editMode ? "Updating..." : "Creating..."}
              </>
            ) : (
              <>
                {editMode ? "Update Sub Service" : "Create Sub Service"}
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

export default AddNewSubServicePage;