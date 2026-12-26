import { resolveImageUrl } from "../../utils/imageUrl";
// [ADMIN]
// phozt-admin/src/pages/PagesManagement/AddNewSubServicePage.jsx

import React, { useState, useEffect, useCallback, useRef } from "react";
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
import RichTextEditor from "../../components/RichTextEditor";

import {
  createSubService,
  updateSubService,
  clearSubServiceError as clearError,
  clearSubServiceSuccess as clearSuccess,
} from "../../redux/subServiceSlice";

const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// Small unique-id helper — avoids Date.now() collisions when
// multiple files are selected in the same gallery upload batch.
const makeId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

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
  //
  // "Top Searches" tab removed entirely per request.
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
  ];

  // =========================================================
  // FORM DATA
  // =========================================================

  // Card fields (eventCount, duration, startingPrice,
  // includedServices, rating, buttonTitle, buttonUrl, image) are
  // kept in state — not rendered anywhere in this form — purely so
  // submitting never blanks out the existing card. The card itself
  // is managed elsewhere (storefront card UI).
  //
  // NOTE: `category` has been removed entirely — it was never
  // rendered as a visible field and is no longer sent to the API.
  const buildFormData = (src) => ({
    title: src?.title || "",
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

  const buildGalleryItems = (src) =>
    (src?.gallery?.images || []).map((img, i) => ({
      id: `existing-${i}`,
      url: img.url,
      caption: img.caption || "",
      file: null,
      replacedExistingUrl: null,
    }));

  const [formData, setFormData] = useState(buildFormData(existing));

  // Gallery — kept separate since it mixes existing URLs + new File objects
  const [galleryItems, setGalleryItems] = useState(buildGalleryItems(existing));
  const [gallerySectionTitle, setGallerySectionTitle] = useState(
    existing?.gallery?.sectionTitle || "Gallery"
  );

  // Drag-to-reorder state for the Gallery tab
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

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
  // RE-SYNC formData WHEN `existing` FIRST BECOMES AVAILABLE
  //
  // FIX (v1): formData was previously initialized ONLY from the
  // useState(...) call above, which runs exactly once on the
  // component's first render. If this modal opens in edit mode
  // before `subServices` has finished loading into Redux, `existing`
  // is `undefined` at that first render and every nested field
  // silently initializes as empty, with nothing to catch it up later.
  //
  // FIX (v2 — this version): the original re-fix re-ran this effect
  // on ANY change to `existing`. Because `existing` is recomputed via
  // `.find()` on every render, it gets a brand-new object reference
  // whenever the `subServices` array in Redux changes for ANY reason
  // (e.g. a background refetch/poll, another record being edited
  // elsewhere, a websocket update) — not just when this record first
  // loads. That caused the form to be silently overwritten with
  // server data while the user was actively typing, discarding their
  // unsaved edits.
  //
  // The fix: only ever hydrate the form from `existing` ONCE, the
  // first time it becomes available after the modal opens. We track
  // that with a ref instead of relying on `existing`'s identity.
  // If the user needs "load latest from server" behavior later,
  // that should be an explicit action (e.g. a "Reload" button), not
  // an automatic effect.
  // =========================================================

  const hydratedRef = useRef(false);

  useEffect(() => {
    // Reset the guard whenever we start editing a different record
    // (or leave edit mode), so switching records still hydrates once.
    hydratedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMode, subServiceId]);

  useEffect(() => {
    if (!editMode || !existing || hydratedRef.current) return;

    hydratedRef.current = true;

    setFormData(buildFormData(existing));
    setGalleryItems(buildGalleryItems(existing));
    setGallerySectionTitle(existing?.gallery?.sectionTitle || "Gallery");

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing]);

  // =========================================================
  // CLEAN UP BLOB URLS ON UNMOUNT
  //
  // Every URL.createObjectURL() call (banner upload, gallery
  // upload, gallery replace) allocates a blob URL that the
  // browser holds in memory until explicitly revoked. Track every
  // blob URL we create and revoke any still-outstanding ones when
  // the modal closes.
  // =========================================================

  const blobUrlsRef = useRef(new Set());

  const trackBlobUrl = (url) => {
    blobUrlsRef.current.add(url);
    return url;
  };

  const releaseBlobUrl = (url) => {
    if (url && blobUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      blobUrlsRef.current.delete(url);
    }
  };

  useEffect(() => {
    return () => {
      blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrlsRef.current.clear();
    };
  }, []);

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
      const previewUrl = trackBlobUrl(URL.createObjectURL(file));

      setFormData((prev) => {
        // Release the previous banner blob (if any) now that it's replaced
        if (prev.basicInfo.bannerImageFile) {
          releaseBlobUrl(prev.basicInfo.bannerImage);
        }
        return {
          ...prev,
          basicInfo: {
            ...prev.basicInfo,
            bannerImage: previewUrl,
            bannerImageFile: file,
          },
        };
      });

      toast.success("Banner image ready for upload");
    } catch (uploadError) {
      toast.error("Failed to process banner image");
      console.error("Banner upload error:", uploadError);
    }
  };

  const removeBannerImage = () => {
    setFormData((prev) => {
      if (prev.basicInfo.bannerImageFile) {
        releaseBlobUrl(prev.basicInfo.bannerImage);
      }
      return {
        ...prev,
        basicInfo: {
          ...prev.basicInfo,
          bannerImage: "",
          bannerImageFile: null,
        },
      };
    });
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
        id: makeId("new"),
        url: trackBlobUrl(URL.createObjectURL(file)),
        caption: "",
        file,
        replacedExistingUrl: null,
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
    setGalleryItems((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target?.file) releaseBlobUrl(target.url);
      return prev.filter((img) => img.id !== id);
    });
  };

  // REPLACE an existing gallery image in place — keeps its position
  // and caption, just swaps the picture. `replacedExistingUrl` is
  // carried along so the backend can (optionally) clean up the old
  // Cloudinary asset once the new one is uploaded.
  const replaceGalleryItem = (id, file) => {
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      toast.error(`"${file.name}" is not a valid image type`);
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error(`"${file.name}" exceeds 5MB`);
      return;
    }
    setGalleryItems((prev) =>
      prev.map((img) => {
        if (img.id !== id) return img;

        // If we're replacing an already-locally-swapped image, release
        // its previous blob preview before creating a new one.
        if (img.file) releaseBlobUrl(img.url);

        return {
          ...img,
          url: trackBlobUrl(URL.createObjectURL(file)), // local preview only
          file,
          replacedExistingUrl: img.file ? img.replacedExistingUrl : img.url,
        };
      })
    );
  };

  // DRAG & DROP REORDER (native HTML5 DnD — no extra dependency)
  const handleDragStart = (index) => {
    if (isSubmitting) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (index !== dragOverIndex) setDragOverIndex(index);
  };

  const handleDrop = (index) => {
    if (draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    setGalleryItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(draggedIndex, 1);
      next.splice(index, 0, moved);
      return next;
    });
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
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

    // =======================================================
    // GALLERY — ORDERED MANIFEST
    //
    // galleryItems is the single source of truth for order (drag
    // & drop reorders this array directly). Each entry becomes
    // either an "existing" reference (unchanged image) or a "new"
    // reference (brand-new upload OR a replacement for an existing
    // image) pointing at a FormData field name below.
    //
    // NOTE: this replaces the old approach of sending existing
    // images and new files as two separate, unordered groups —
    // that approach silently lost order/replacements. The backend
    // must read gallery.order (not gallery.images) and rebuild the
    // final images[] array by walking this list in sequence,
    // uploading each referenced file field to Cloudinary as it
    // goes, and substituting the resulting URL into that slot.
    // =======================================================

    const galleryFilesToSend = [];
    let newFileCounter = 0;

    const galleryManifest = galleryItems.map((img) => {
      if (img.file) {
        const fieldName = `gallery_image${newFileCounter}`;
        galleryFilesToSend.push({ fieldName, file: img.file });
        newFileCounter += 1;
        return {
          type: "new",
          fieldName,
          caption: img.caption || "",
          replacesUrl: img.replacedExistingUrl || null,
        };
      }
      return {
        type: "existing",
        url: img.url,
        caption: img.caption || "",
      };
    });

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
              (img) => typeof img === "string" && img.trim() !== ""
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
        // Ordered list — backend rebuilds gallery.images[] by
        // walking this array in sequence (see note above).
        order: galleryManifest,
      },

      seo: formData.seo,
      internalLinks: formData.internalLinks,
      otherVendors: otherVendorsWithoutFiles,
      reviews: formData.reviews,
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

    galleryFilesToSend.forEach(({ fieldName, file }) => {
      formDataToSend.append(fieldName, file);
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
              {/* Uses the same RichTextEditor as Content's Main
                  Description, so Bold, line breaks, lists, etc. are
                  available here too. */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Short Description
                  <span className="text-gray-400 text-xs ml-1">
                    (used on the card)
                  </span>
                </label>

                <RichTextEditor
                  value={formData.description}
                  onChange={(value) => setField("description", value)}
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
                        src={resolveImageUrl(formData.basicInfo.bannerImage)}
                        alt="Banner Preview"
                        className="w-full h-full object-cover rounded border"
                      />

                      <button
                        type="button"
                        onClick={removeBannerImage}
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

                <RichTextEditor
                  value={formData.basicInfo.h1Description}
                  onChange={(value) =>
                    handleInputChange("basicInfo", "h1Description", value)
                  }
                  disabled={isSubmitting}
                />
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

              {galleryItems.length > 1 && (
                <p className="text-xs text-gray-500">
                  Drag the ⋮⋮ handle on a card to reorder images.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {galleryItems.map((img, index) => (
                  <div
                    key={img.id}
                    draggable={!isSubmitting}
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={() => handleDrop(index)}
                    onDragEnd={handleDragEnd}
                    className={`border rounded-xl p-3 flex gap-3 relative cursor-move transition
                      ${
                        dragOverIndex === index
                          ? "border-purple-500 border-2 bg-purple-50"
                          : "border-gray-300"
                      }
                      ${draggedIndex === index ? "opacity-40" : ""}`}
                  >
                    {/* DRAG HANDLE */}
                    <div
                      className="flex flex-col justify-center text-gray-400 select-none px-1"
                      title="Drag to reorder"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M7 4a1 1 0 11-2 0 1 1 0 012 0zM7 10a1 1 0 11-2 0 1 1 0 012 0zM7 16a1 1 0 11-2 0 1 1 0 012 0zM15 4a1 1 0 11-2 0 1 1 0 012 0zM15 10a1 1 0 11-2 0 1 1 0 012 0zM15 16a1 1 0 11-2 0 1 1 0 012 0z" />
                      </svg>
                    </div>

                    <img
                      src={resolveImageUrl(img.url)}
                      alt="Gallery item"
                      className="w-20 h-20 object-cover rounded border flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <label className="block text-xs font-medium mb-1">Caption</label>
                      <input
                        type="text"
                        value={img.caption}
                        onChange={(e) => updateGalleryCaption(img.id, e.target.value)}
                        className="w-full px-2 py-1.5 border border-black text-sm"
                        disabled={isSubmitting}
                      />

                      {/* REPLACE */}
                      <label className="inline-block mt-2 text-xs font-medium text-purple-600 cursor-pointer hover:underline">
                        Replace image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isSubmitting}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) replaceGalleryItem(img.id, file);
                            e.target.value = "";
                          }}
                        />
                      </label>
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