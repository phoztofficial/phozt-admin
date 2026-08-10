// [ADMIN] phozt-admin/src/pages/PagesManagement/AddNewSubServicePage.jsx

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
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

  const [activeTab, setActiveTab] = useState("Basic Info");

  // NOTE: "Basic Info" is Title + Description only.
  // "Page Settings" now holds ONLY the detail-page setup fields
  // (slug, status, H1 description, banner image, active toggle).
  // The card fields (category, event count, duration, price, rating,
  // button, card image) are no longer editable from this form — the
  // card already exists (see the storefront card UI) — but they're
  // still kept in formData/state below so saving never wipes them.
  const tabs = [
    "Basic Info",
    "Page Settings",
    "Content",
    "Gallery",
    "SEO",
    "Internal Links",
    "Pricing Packages",
    "Reviews",
    "FAQs",
    "Rating Schema",
  ];

  // =========================================================
  // FORM DATA
  // =========================================================

  const [formData, setFormData] = useState({
    // card fields — kept in state (not rendered) so submit doesn't blank them
    title: existing?.title || "",
    category: existing?.category || "GENERAL",
    description: existing?.description || "",
    eventCount: existing?.eventCount || "",
    duration: existing?.duration || "",
    startingPrice: existing?.startingPrice || "",
    includedServices: (existing?.includedServices || []).join(", "),
    ratingValue: existing?.rating?.value ?? "",
    ratingReviews: existing?.rating?.reviews ?? "",
    buttonTitle: existing?.buttonTitle || "Explore Packages",
    buttonUrl: existing?.buttonUrl || "",
    active: existing?.active ?? true,

    // card image — kept in state (not rendered) so submit doesn't blank it
    image: existing?.image || "",
    imageFile: null,

    // detail-page fields (rendered in Page Settings)
    basicInfo: {
      slugUrl: existing?.basicInfo?.slugUrl || "",
      h1Description: existing?.basicInfo?.h1Description || "",
      status: existing?.basicInfo?.status || "Draft",
      bannerImage: existing?.basicInfo?.bannerImage || "",
      bannerImageFile: null,
    },

    content: {
      mainHeading: existing?.content?.mainHeading || "",
      mainTitle: existing?.content?.mainTitle || "",
      mainDescription: existing?.content?.mainDescription || "",
      subDescription: existing?.content?.subDescription || "",
      sections: existing?.content?.sections || [],
    },

    seo: {
      metaTitle: existing?.seo?.metaTitle || "",
      metaDescription: existing?.seo?.metaDescription || "",
      focusedKeyword: existing?.seo?.focusedKeyword || "",
    },

    internalLinks: {
      linkPairs: existing?.internalLinks?.linkPairs || [],
    },

    pricingPackages: {
      sectionTitle: existing?.pricingPackages?.sectionTitle || "",
      description: existing?.pricingPackages?.description || "",
      packages: existing?.pricingPackages?.packages || [],
    },

    detailReviews: existing?.detailReviews || [],

    faqs: existing?.faqs || [],

    ratingSchema: existing?.ratingSchema || {
      enabled: true,
      schemaType: "Service",
      itemName: "",
      description: "",
      ratingValue: "",
      reviewCount: "",
      bestRating: 5,
      worstRating: 1,
    },
  });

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

    setFormData({
      title: existing?.title || "",
      category: existing?.category || "GENERAL",
      description: existing?.description || "",
      eventCount: existing?.eventCount || "",
      duration: existing?.duration || "",
      startingPrice: existing?.startingPrice || "",
      includedServices: (existing?.includedServices || []).join(", "),
      ratingValue: existing?.rating?.value ?? "",
      ratingReviews: existing?.rating?.reviews ?? "",
      buttonTitle: existing?.buttonTitle || "Explore Packages",
      buttonUrl: existing?.buttonUrl || "",
      active: existing?.active ?? true,

      image: existing?.image || "",
      imageFile: null,

      basicInfo: {
        slugUrl: existing?.basicInfo?.slugUrl || "",
        h1Description: existing?.basicInfo?.h1Description || "",
        status: existing?.basicInfo?.status || "Draft",
        bannerImage: existing?.basicInfo?.bannerImage || "",
        bannerImageFile: null,
      },

      content: {
        mainHeading: existing?.content?.mainHeading || "",
        mainTitle: existing?.content?.mainTitle || "",
        mainDescription: existing?.content?.mainDescription || "",
        subDescription: existing?.content?.subDescription || "",
        sections: existing?.content?.sections || [],
      },

      seo: {
        metaTitle: existing?.seo?.metaTitle || "",
        metaDescription: existing?.seo?.metaDescription || "",
        focusedKeyword: existing?.seo?.focusedKeyword || "",
      },

      internalLinks: {
        linkPairs: existing?.internalLinks?.linkPairs || [],
      },

      pricingPackages: {
        sectionTitle: existing?.pricingPackages?.sectionTitle || "",
        description: existing?.pricingPackages?.description || "",
        packages: existing?.pricingPackages?.packages || [],
      },

      detailReviews: existing?.detailReviews || [],

      faqs: existing?.faqs || [],

      ratingSchema: existing?.ratingSchema || {
        enabled: true,
        schemaType: "Service",
        itemName: "",
        description: "",
        ratingValue: "",
        reviewCount: "",
        bestRating: 5,
        worstRating: 1,
      },
    });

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
  // GENERIC HANDLERS
  // =========================================================

  const setField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const setNested = (section, field, value) =>
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));

  // =========================================================
  // CARD IMAGE (handler kept — no longer wired to a visible input,
  // but harmless to leave in place in case you re-add it later)
  // =========================================================

  const handleImageUpload = (e) => {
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
    setFormData((prev) => ({
      ...prev,
      image: URL.createObjectURL(file),
      imageFile: file,
    }));
  };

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
    setFormData((prev) => ({
      ...prev,
      basicInfo: {
        ...prev.basicInfo,
        bannerImage: URL.createObjectURL(file),
        bannerImageFile: file,
      },
    }));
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
  // CONTENT SECTIONS
  // =========================================================

  const addContentSection = () => {
    setNested("content", "sections", [
      ...formData.content.sections,
      { heading: "", paragraph: "", points: [] },
    ]);
  };

  const updateContentSection = (index, field, value) => {
    const updated = [...formData.content.sections];
    updated[index] = { ...updated[index], [field]: value };
    setNested("content", "sections", updated);
  };

  const removeContentSection = (index) => {
    setNested(
      "content",
      "sections",
      formData.content.sections.filter((_, i) => i !== index)
    );
  };

  // =========================================================
  // INTERNAL LINKS
  // =========================================================

  const addLinkPair = () => {
    setNested("internalLinks", "linkPairs", [
      ...formData.internalLinks.linkPairs,
      { blockName: "", linkUrl: "" },
    ]);
  };

  const updateLinkPair = (index, field, value) => {
    const updated = [...formData.internalLinks.linkPairs];
    updated[index] = { ...updated[index], [field]: value };
    setNested("internalLinks", "linkPairs", updated);
  };

  const removeLinkPair = (index) => {
    setNested(
      "internalLinks",
      "linkPairs",
      formData.internalLinks.linkPairs.filter((_, i) => i !== index)
    );
  };

  // =========================================================
  // PRICING PACKAGES
  // =========================================================

  const addPricingPackage = () => {
    setNested("pricingPackages", "packages", [
      ...formData.pricingPackages.packages,
      { title: "", subtitle: "", priceRange: "", buttonText: "BOOK NOW", rows: [] },
    ]);
  };

  const updatePricingPackage = (index, field, value) => {
    const updated = [...formData.pricingPackages.packages];
    updated[index] = { ...updated[index], [field]: value };
    setNested("pricingPackages", "packages", updated);
  };

  const removePricingPackage = (index) => {
    setNested(
      "pricingPackages",
      "packages",
      formData.pricingPackages.packages.filter((_, i) => i !== index)
    );
  };

  const addPricingRow = (pkgIndex) => {
    const updated = [...formData.pricingPackages.packages];
    updated[pkgIndex] = {
      ...updated[pkgIndex],
      rows: [...(updated[pkgIndex].rows || []), { label: "", values: [] }],
    };
    setNested("pricingPackages", "packages", updated);
  };

  const updatePricingRow = (pkgIndex, rowIndex, field, value) => {
    const updated = [...formData.pricingPackages.packages];
    const rows = [...(updated[pkgIndex].rows || [])];
    if (field === "values") {
      rows[rowIndex] = {
        ...rows[rowIndex],
        values: value.split(",").map((v) => v.trim()).filter(Boolean),
      };
    } else {
      rows[rowIndex] = { ...rows[rowIndex], [field]: value };
    }
    updated[pkgIndex] = { ...updated[pkgIndex], rows };
    setNested("pricingPackages", "packages", updated);
  };

  const removePricingRow = (pkgIndex, rowIndex) => {
    const updated = [...formData.pricingPackages.packages];
    updated[pkgIndex] = {
      ...updated[pkgIndex],
      rows: updated[pkgIndex].rows.filter((_, i) => i !== rowIndex),
    };
    setNested("pricingPackages", "packages", updated);
  };

  // =========================================================
  // REVIEWS
  // =========================================================

  const addReview = () => {
    setField("detailReviews", [
      ...formData.detailReviews,
      { reviewerName: "", reviewerContent: "", rating: 5, display: true },
    ]);
  };

  const updateReview = (index, field, value) => {
    const updated = [...formData.detailReviews];
    updated[index] = { ...updated[index], [field]: value };
    setField("detailReviews", updated);
  };

  const removeReview = (index) => {
    setField(
      "detailReviews",
      formData.detailReviews.filter((_, i) => i !== index)
    );
  };

  // =========================================================
  // FAQS
  // =========================================================

  const addFaq = () => {
    setField("faqs", [
      ...formData.faqs,
      { question: "", answer: "", display: true, sortOrder: formData.faqs.length },
    ]);
  };

  const updateFaq = (index, field, value) => {
    const updated = [...formData.faqs];
    updated[index] = { ...updated[index], [field]: value };
    setField("faqs", updated);
  };

  const removeFaq = (index) => {
    setField("faqs", formData.faqs.filter((_, i) => i !== index));
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      toast.error("Title is required");
      setActiveTab("Basic Info");
      return;
    }

    const existingGalleryImages = galleryItems
      .filter((img) => !img.file)
      .map((img) => ({ url: img.url, caption: img.caption }));

    const newGalleryFiles = galleryItems.filter((img) => img.file);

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

      content: formData.content,

      gallery: {
        sectionTitle: gallerySectionTitle,
        images: existingGalleryImages, // new files appended by backend after upload
      },

      seo: formData.seo,
      internalLinks: formData.internalLinks,
      pricingPackages: formData.pricingPackages,
      detailReviews: formData.detailReviews,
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
    <div
      className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4 sm:p-6"
      onClick={handleCancel}
    >
      <div
        className="bg-white shadow-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER — unchanged */}
        <div className="border-b px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-black">
              {editMode ? "Edit Sub Service" : "Add New Sub Service"}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {formData.basicInfo.slugUrl
                ? `Detail page — /${formData.basicInfo.slugUrl.replace(/^\//, "")}`
                : "Card only — add a slug in Page Settings to create a detail page"}
            </p>
          </div>
          {isSubmitting && <div className="text-sm text-gray-500">Saving...</div>}
        </div>

        {/* TABS */}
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

        {/* SCROLLABLE FORM */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* ============================ BASIC INFO ============================ */}
          {activeTab === "Basic Info" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Page Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setField("title", e.target.value)}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setField("description", e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          )}

          {/* ============================ PAGE SETTINGS ============================ */}
          {/* Trimmed down to Detail Page setup only. Card fields (category,
              event count, duration, price, rating, button, card image) were
              removed from this UI — the card already exists — but they still
              live in formData/state above so saving never blanks them out. */}
          {activeTab === "Page Settings" && (
            <div className="space-y-6">
              <div className="space-y-6">
                <h3 className="text-sm font-semibold text-black">
                  Detail Page (optional — set a slug to publish a full page)
                </h3>

                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-black mb-2">
                      Slug / URL
                    </label>
                    <input
                      type="text"
                      placeholder="wedding-photography"
                      value={formData.basicInfo.slugUrl}
                      onChange={(e) => setNested("basicInfo", "slugUrl", e.target.value)}
                      className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="w-full sm:w-64">
                    <label className="block text-sm font-medium text-black mb-2">
                      Status
                    </label>
                    <select
                      value={formData.basicInfo.status}
                      onChange={(e) => setNested("basicInfo", "status", e.target.value)}
                      className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                      disabled={isSubmitting}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    H1 Description
                  </label>
                  <textarea
                    value={formData.basicInfo.h1Description}
                    onChange={(e) =>
                      setNested("basicInfo", "h1Description", e.target.value)
                    }
                    rows={4}
                    className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Banner Image
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      disabled={isSubmitting}
                      className="text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                    />
                    {formData.basicInfo.bannerImage && (
                      <div className="relative w-24 h-16 flex-shrink-0">
                        <img
                          src={formData.basicInfo.bannerImage}
                          alt="Banner preview"
                          className="w-full h-full object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setNested("basicInfo", "bannerImage", "") ||
                            setNested("basicInfo", "bannerImageFile", null)
                          }
                          disabled={isSubmitting}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                </div>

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
            </div>
          )}

          {/* ============================ CONTENT ============================ */}
          {activeTab === "Content" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Main Heading
                  </label>
                  <input
                    type="text"
                    value={formData.content.mainHeading}
                    onChange={(e) => setNested("content", "mainHeading", e.target.value)}
                    className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Main Title
                  </label>
                  <input
                    type="text"
                    value={formData.content.mainTitle}
                    onChange={(e) => setNested("content", "mainTitle", e.target.value)}
                    className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Main Description
                </label>
                <textarea
                  value={formData.content.mainDescription}
                  onChange={(e) =>
                    setNested("content", "mainDescription", e.target.value)
                  }
                  rows={4}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Sub Description
                </label>
                <textarea
                  value={formData.content.subDescription}
                  onChange={(e) =>
                    setNested("content", "subDescription", e.target.value)
                  }
                  rows={3}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-black">Sections</h3>
                <button
                  type="button"
                  onClick={addContentSection}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800"
                >
                  + Add Section
                </button>
              </div>

              {formData.content.sections.length === 0 && (
                <p className="text-sm text-gray-500">No sections added yet.</p>
              )}

              {formData.content.sections.map((section, index) => (
                <div
                  key={index}
                  className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-3 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeContentSection(index)}
                    disabled={isSubmitting}
                    className="absolute top-3 right-3 text-red-500 text-sm hover:underline"
                  >
                    Remove
                  </button>
                  <div>
                    <label className="block text-sm font-medium mb-1">Heading</label>
                    <input
                      type="text"
                      value={section.heading || ""}
                      onChange={(e) =>
                        updateContentSection(index, "heading", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-black text-sm"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Paragraph</label>
                    <textarea
                      value={section.paragraph || ""}
                      onChange={(e) =>
                        updateContentSection(index, "paragraph", e.target.value)
                      }
                      rows={3}
                      className="w-full px-3 py-2 border border-black text-sm resize-none"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Points (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(section.points || []).join(", ")}
                      onChange={(e) =>
                        updateContentSection(
                          index,
                          "points",
                          e.target.value.split(",").map((p) => p.trim()).filter(Boolean)
                        )
                      }
                      className="w-full px-3 py-2 border border-black text-sm"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ============================ GALLERY ============================ */}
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

          {/* ============================ SEO ============================ */}
          {activeTab === "SEO" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Meta Title
                </label>
                <input
                  type="text"
                  value={formData.seo.metaTitle}
                  onChange={(e) => setNested("seo", "metaTitle", e.target.value)}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Meta Description
                </label>
                <textarea
                  value={formData.seo.metaDescription}
                  onChange={(e) => setNested("seo", "metaDescription", e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Focused Keyword
                </label>
                <input
                  type="text"
                  value={formData.seo.focusedKeyword}
                  onChange={(e) => setNested("seo", "focusedKeyword", e.target.value)}
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          )}

          {/* ============================ INTERNAL LINKS ============================ */}
          {activeTab === "Internal Links" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-black">Link Pairs</h3>
                <button
                  type="button"
                  onClick={addLinkPair}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800"
                >
                  + Add Link
                </button>
              </div>

              {formData.internalLinks.linkPairs.length === 0 && (
                <p className="text-sm text-gray-500">No internal links added yet.</p>
              )}

              {formData.internalLinks.linkPairs.map((pair, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <input
                    type="text"
                    placeholder="Block name"
                    value={pair.blockName || ""}
                    onChange={(e) => updateLinkPair(index, "blockName", e.target.value)}
                    className="flex-1 px-3 py-2 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                  <input
                    type="text"
                    placeholder="/link-url"
                    value={pair.linkUrl || ""}
                    onChange={(e) => updateLinkPair(index, "linkUrl", e.target.value)}
                    className="flex-1 px-3 py-2 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => removeLinkPair(index)}
                    disabled={isSubmitting}
                    className="text-red-500 text-sm hover:underline px-2 py-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ============================ PRICING PACKAGES ============================ */}
          {activeTab === "Pricing Packages" && (
            <div className="space-y-6">
              <div className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Section Title
                  </label>
                  <input
                    type="text"
                    value={formData.pricingPackages.sectionTitle}
                    onChange={(e) =>
                      setNested("pricingPackages", "sectionTitle", e.target.value)
                    }
                    className="w-full px-4 py-2 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Section Description
                  </label>
                  <textarea
                    value={formData.pricingPackages.description}
                    onChange={(e) =>
                      setNested("pricingPackages", "description", e.target.value)
                    }
                    rows={3}
                    className="w-full px-4 py-2 border border-black text-sm resize-none"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-black">Packages</h3>
                <button
                  type="button"
                  onClick={addPricingPackage}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800"
                >
                  + Add Package
                </button>
              </div>

              {formData.pricingPackages.packages.length === 0 && (
                <p className="text-sm text-gray-500">No packages added yet.</p>
              )}

              {formData.pricingPackages.packages.map((pkg, pkgIndex) => (
                <div
                  key={pkgIndex}
                  className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4 relative"
                >
                  <button
                    type="button"
                    onClick={() => removePricingPackage(pkgIndex)}
                    disabled={isSubmitting}
                    className="absolute top-3 right-3 text-red-500 text-sm hover:underline"
                  >
                    Remove
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Title</label>
                      <input
                        type="text"
                        value={pkg.title || ""}
                        onChange={(e) =>
                          updatePricingPackage(pkgIndex, "title", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={pkg.subtitle || ""}
                        onChange={(e) =>
                          updatePricingPackage(pkgIndex, "subtitle", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Price Range</label>
                      <input
                        type="text"
                        value={pkg.priceRange || ""}
                        onChange={(e) =>
                          updatePricingPackage(pkgIndex, "priceRange", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Button Text</label>
                      <input
                        type="text"
                        value={pkg.buttonText || "BOOK NOW"}
                        onChange={(e) =>
                          updatePricingPackage(pkgIndex, "buttonText", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium">Rows</label>
                      <button
                        type="button"
                        onClick={() => addPricingRow(pkgIndex)}
                        disabled={isSubmitting}
                        className="text-xs px-3 py-1.5 border border-black rounded hover:bg-gray-50"
                      >
                        + Add Row
                      </button>
                    </div>
                    {(pkg.rows || []).map((row, rowIndex) => (
                      <div key={rowIndex} className="flex gap-2 items-start">
                        <input
                          type="text"
                          placeholder="Label"
                          value={row.label || ""}
                          onChange={(e) =>
                            updatePricingRow(pkgIndex, rowIndex, "label", e.target.value)
                          }
                          className="w-1/3 px-2 py-1.5 border border-black text-sm"
                          disabled={isSubmitting}
                        />
                        <input
                          type="text"
                          placeholder="Values (comma separated)"
                          value={(row.values || []).join(", ")}
                          onChange={(e) =>
                            updatePricingRow(pkgIndex, rowIndex, "values", e.target.value)
                          }
                          className="flex-1 px-2 py-1.5 border border-black text-sm"
                          disabled={isSubmitting}
                        />
                        <button
                          type="button"
                          onClick={() => removePricingRow(pkgIndex, rowIndex)}
                          disabled={isSubmitting}
                          className="text-red-500 text-xs hover:underline px-2 py-1.5"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ============================ REVIEWS ============================ */}
          {activeTab === "Reviews" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-black">Reviews</h3>
                <button
                  type="button"
                  onClick={addReview}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800"
                >
                  + Add Review
                </button>
              </div>

              {formData.detailReviews.length === 0 && (
                <p className="text-sm text-gray-500">No reviews added yet.</p>
              )}

              {formData.detailReviews.map((review, index) => (
                <div
                  key={index}
                  className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-3 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeReview(index)}
                    disabled={isSubmitting}
                    className="absolute top-3 right-3 text-red-500 text-sm hover:underline"
                  >
                    Remove
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Reviewer Name
                      </label>
                      <input
                        type="text"
                        value={review.reviewerName || ""}
                        onChange={(e) =>
                          updateReview(index, "reviewerName", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Rating</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={review.rating ?? 5}
                        onChange={(e) =>
                          updateReview(index, "rating", Number(e.target.value))
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Content</label>
                    <textarea
                      value={review.reviewerContent || ""}
                      onChange={(e) =>
                        updateReview(index, "reviewerContent", e.target.value)
                      }
                      rows={2}
                      className="w-full px-3 py-2 border border-black text-sm resize-none"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={review.display ?? true}
                      onChange={(e) => updateReview(index, "display", e.target.checked)}
                      disabled={isSubmitting}
                    />
                    <label className="text-sm">Display on page</label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ============================ FAQS ============================ */}
          {activeTab === "FAQs" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-black">FAQs</h3>
                <button
                  type="button"
                  onClick={addFaq}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800"
                >
                  + Add FAQ
                </button>
              </div>

              {formData.faqs.length === 0 && (
                <p className="text-sm text-gray-500">No FAQs added yet.</p>
              )}

              {formData.faqs.map((faq, index) => (
                <div
                  key={index}
                  className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-3 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeFaq(index)}
                    disabled={isSubmitting}
                    className="absolute top-3 right-3 text-red-500 text-sm hover:underline"
                  >
                    Remove
                  </button>
                  <div>
                    <label className="block text-sm font-medium mb-1">Question</label>
                    <input
                      type="text"
                      value={faq.question || ""}
                      onChange={(e) => updateFaq(index, "question", e.target.value)}
                      className="w-full px-3 py-2 border border-black text-sm"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Answer</label>
                    <textarea
                      value={faq.answer || ""}
                      onChange={(e) => updateFaq(index, "answer", e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-black text-sm resize-none"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={faq.display ?? true}
                      onChange={(e) => updateFaq(index, "display", e.target.checked)}
                      disabled={isSubmitting}
                    />
                    <label className="text-sm">Display on page</label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ============================ RATING SCHEMA ============================ */}
          {activeTab === "Rating Schema" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.ratingSchema.enabled}
                  onChange={(e) => setNested("ratingSchema", "enabled", e.target.checked)}
                  disabled={isSubmitting}
                />
                <label className="text-sm font-medium">Enable rating schema</label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={formData.ratingSchema.itemName}
                    onChange={(e) => setNested("ratingSchema", "itemName", e.target.value)}
                    className="w-full px-4 py-2.5 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Schema Type
                  </label>
                  <input
                    type="text"
                    value={formData.ratingSchema.schemaType}
                    onChange={(e) =>
                      setNested("ratingSchema", "schemaType", e.target.value)
                    }
                    className="w-full px-4 py-2.5 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Description
                </label>
                <textarea
                  value={formData.ratingSchema.description}
                  onChange={(e) =>
                    setNested("ratingSchema", "description", e.target.value)
                  }
                  rows={3}
                  className="w-full px-4 py-2.5 border border-black text-sm resize-none"
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Rating Value
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.ratingSchema.ratingValue ?? ""}
                    onChange={(e) =>
                      setNested(
                        "ratingSchema",
                        "ratingValue",
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="w-full px-4 py-2.5 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Review Count
                  </label>
                  <input
                    type="number"
                    value={formData.ratingSchema.reviewCount ?? ""}
                    onChange={(e) =>
                      setNested(
                        "ratingSchema",
                        "reviewCount",
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="w-full px-4 py-2.5 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Best Rating
                  </label>
                  <input
                    type="number"
                    value={formData.ratingSchema.bestRating}
                    onChange={(e) =>
                      setNested("ratingSchema", "bestRating", Number(e.target.value))
                    }
                    className="w-full px-4 py-2.5 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Worst Rating
                  </label>
                  <input
                    type="number"
                    value={formData.ratingSchema.worstRating}
                    onChange={(e) =>
                      setNested("ratingSchema", "worstRating", Number(e.target.value))
                    }
                    className="w-full px-4 py-2.5 border border-black text-sm"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER — unchanged */}
        <div className="border-t px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="px-6 py-2.5 border border-black font-medium text-black hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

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