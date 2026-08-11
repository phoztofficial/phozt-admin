// [ADMIN]
// phozt-admin/src/pages/PagesManagement/AddNewServicePage.jsx

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import Content from "../../components/Page HomePage/ServiceContent";
import Seo from "../../components/Page HomePage/ServiceSeo";
import InternalLinks from "../../components/Page HomePage/ServiceInternalLinks";
import MainVendors from "../../components/Page HomePage/MainVendor";
import Reviews from "../../components/Page HomePage/ServiceReviews";
import Faqs from "../../components/Page HomePage/Faqs";
import RatingSchema from "../../components/Page HomePage/RatingSchema";
import ServicePricingPackages from "../../components/Page HomePage/ServicePricingPackages";
import ServiceSubServices from "../../components/ServiceSubServices";

import {
  createServicePage,
  updateServicePage,
  clearServicePagesError,
  clearServicePagesSuccess,
  fetchServicePageById,
  fetchAllServicePages,
} from "../../redux/servicePageSlice";

import { fetchCities } from "../../redux/citiesSlice";

import { toast } from "react-toastify";

const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const AddNewServicePage = ({
  onClose,
  editMode = false,
  servicePageId = null,
}) => {
  const dispatch = useDispatch();

  // =========================================================
  // REDUX STATE
  // =========================================================

  const {
    loadingAction,
    error,
    success,
    message,
    currentServicePage,
    servicePages, // full list — used to populate the "Explore Packages" link dropdown
  } = useSelector((state) => state.servicepages);

  const {
    cities,
    loading: citiesLoading,
  } = useSelector((state) => state.cities);

  const isSubmitting = loadingAction;

  // =========================================================
  // GUARD: only auto-close after an actual Create/Update
  // submit — not after any other fetch (fetchCities,
  // fetchAllServicePages, fetchServicePageById) that happens
  // to also touch `success` / `message` on this slice.
  // =========================================================

  const justSubmittedRef = useRef(false);

  // =========================================================
  // ACTIVE TAB
  // =========================================================

  const [activeTab, setActiveTab] = useState("Basic Info");

  // =========================================================
  // FORM DATA
  // =========================================================

  /*
   * IMPORTANT:
   *
   * location: ""
   * = GENERIC SERVICE PAGE
   *
   * location: city._id
   * = CITY-SPECIFIC SERVICE PAGE
   */

  const [formData, setFormData] = useState({
    basicInfo: {
      pageTitle: "",
      slugUrl: "",
      h1Description: "",
      location: "",
      status: "Published",
      bannerImage: "",
      bannerImageFile: null,
    },

    content: {
      mainHeading: "",
      mainTitle: "",
      mainDescription: "",
      subDescription: "",
      sections: [],
    },

    seo: {
      metaTitle: "",
      metaDescription: "",
      focusedKeyword: "",
    },

    internalLinks: {
      blockName: "",
      urls: [],
      linkBlocks: [],
    },

    // Selected Sub-Service IDs
    services: [],

    mainVendors: [],
    reviews: [],
    topSearches: [],
    faqs: [],

    ratingSchema: {
      enabled: true,
      schemaType: "Service",
      itemName: "",
      description: "",
      ratingValue: "",
      reviewCount: "",
      bestRating: 5,
      worstRating: 1,
    },

    pricingPackages: {
      sectionTitle: "",
      description: "",
      packages: [],
    },

    eventPackages: {
      sectionTitle: "",
      description: "",
      packages: [],
    },
  });

  // =========================================================
  // GALLERY
  // =========================================================
  // Kept separate from formData (like the sub-service page) since it
  // mixes existing image URLs with new File objects that can't live
  // in plain state cleanly.

  const [galleryItems, setGalleryItems] = useState([]);
  const [gallerySectionTitle, setGallerySectionTitle] = useState("Gallery");

  // =========================================================
  // TABS
  // =========================================================

  const tabs = [
    "Basic Info",
    "Page Settings",
    "Content",
    "Gallery",
    "SEO",
    "Internal Links",
    "Services",
    "Main Vendors",
    "Reviews",
    "Pricing Packages",
    "Event Packages",
    "FAQs",
    "Rating Schema",
    "Top Searches",
  ];

  // =========================================================
  // FETCH CITIES
  // =========================================================

  useEffect(() => {
    dispatch(fetchCities());
  }, [dispatch]);

  // =========================================================
  // FETCH ALL SERVICE PAGES (for "Explore Packages" link dropdown)
  // =========================================================

  useEffect(() => {
    // Large limit so the dropdown has the full set of pages to link to.
    // If your list endpoint enforces a hard cap, adjust this or add a
    // dedicated lightweight "list slugs" endpoint later.
    dispatch(fetchAllServicePages({ page: 1, limit: 500 }));
  }, [dispatch]);

  // Pages available to link a package to — excludes the page currently
  // being edited (a package shouldn't "explore" into its own page) and
  // anything without a slug yet.
  const linkablePages = (servicePages || []).filter(
    (page) =>
      page?.basicInfo?.slugUrl &&
      page._id !== servicePageId
  );

  // =========================================================
  // LOAD SERVICE PAGE FOR EDITING
  // =========================================================

  useEffect(() => {
    if (!editMode || !servicePageId) {
      return;
    }

    /*
     * Fetch service page if it is not
     * already loaded.
     */

    if (
      !currentServicePage ||
      currentServicePage._id !== servicePageId
    ) {
      dispatch(fetchServicePageById(servicePageId));
      return;
    }

    /*
     * Populate form after service page
     * has been loaded.
     */

    if (currentServicePage._id === servicePageId) {
      setFormData({
        basicInfo: {
          pageTitle:
            currentServicePage.basicInfo?.pageTitle || "",

          slugUrl:
            currentServicePage.basicInfo?.slugUrl || "",

          h1Description:
            currentServicePage.basicInfo?.h1Description || "",

          /*
           * Empty/null/undefined becomes ""
           * so the generic option works correctly.
           */
          location:
            currentServicePage.basicInfo?.location || "",

          status:
            currentServicePage.basicInfo?.status ||
            "Published",

          bannerImage:
            currentServicePage.basicInfo?.bannerImage || "",

          bannerImageFile: null,
        },

        content: {
          mainHeading:
            currentServicePage.content?.mainHeading || "",

          mainTitle:
            currentServicePage.content?.mainTitle || "",

          mainDescription:
            currentServicePage.content?.mainDescription || "",

          subDescription:
            currentServicePage.content?.subDescription || "",

          sections:
            currentServicePage.content?.sections || [],
        },

        seo:
          currentServicePage.seo || {
            metaTitle: "",
            metaDescription: "",
            focusedKeyword: "",
          },

        internalLinks:
          currentServicePage.internalLinks || {
            blockName: "",
            urls: [],
            linkBlocks: [],
          },

        /*
         * Services can be:
         *
         * ["id1", "id2"]
         *
         * OR
         *
         * [{ _id: "id1" }, { _id: "id2" }]
         */

        services: (currentServicePage.services || [])
          .map((service) =>
            typeof service === "string"
              ? service
              : service?._id
          )
          .filter(Boolean),

        /*
         * MAIN VENDORS
         */

        mainVendors:
          currentServicePage.otherVendors?.map(
            (section) => ({
              title: section.title || "",

              selectedService:
                section.selectedService || "",

              searchQuery:
                section.searchQuery || "",

              isMain:
                section.isMain || false,

              vendors:
                section.vendors?.map(
                  (vendor) => ({
                    studioName:
                      vendor.studioName || "",

                    studioDescription:
                      vendor.studioDescription || "",

                    eventLocation:
                      vendor.eventLocation || "",

                    rating:
                      vendor.rating || "",

                    pricing:
                      vendor.pricing || "",

                    area:
                      vendor.area || "",

                    vendorSlug:
                      vendor.vendorSlug || "",

                    services:
                      Array.isArray(
                        vendor.services
                      )
                        ? vendor.services
                        : [],

                    portfolioImages:
                      vendor.portfolioImages || [],

                    selected:
                      vendor.selected || false,

                    isPremium:
                      vendor.isPremium || false,

                    registeredVendor:
                      vendor.registeredVendor || "",
                  })
                ) || [],
            })
          ) || [],

        reviews:
          currentServicePage.reviews || [],

        topSearches:
          currentServicePage.topSearches || [],

        faqs:
          currentServicePage.faqs || [],

        ratingSchema:
          currentServicePage.ratingSchema || {
            enabled: true,
            schemaType: "Service",
            itemName: "",
            description: "",
            ratingValue: "",
            reviewCount: "",
            bestRating: 5,
            worstRating: 1,
          },

        pricingPackages:
          currentServicePage.pricingPackages || {
            sectionTitle: "",
            description: "",
            packages: [],
          },

        /*
         * Event packages support both:
         *
         * currentServicePage.eventPackages.packages
         *
         * and older records where packages were
         * directly stored in currentServicePage.packages
         */

        eventPackages:
          currentServicePage.eventPackages || {
            sectionTitle: "",
            description: "",
            packages:
              currentServicePage.packages || [],
          },
      });

      // Populate gallery separately (existing URLs only — new files
      // are always added fresh through the file picker).
      setGalleryItems(
        (currentServicePage.gallery?.images || []).map(
          (img, i) => ({
            id: `existing-${i}`,
            url: img.url,
            caption: img.caption || "",
            file: null,
          })
        )
      );

      setGallerySectionTitle(
        currentServicePage.gallery?.sectionTitle || "Gallery"
      );
    }
  }, [
    editMode,
    servicePageId,
    currentServicePage,
    dispatch,
  ]);

  // =========================================================
  // SUCCESS / ERROR
  // =========================================================
  // NOTE: `success` / `message` live on the SAME slice as the
  // fetchCities / fetchAllServicePages / fetchServicePageById
  // calls above. If the slice's reducers set those flags on
  // ANY fulfilled action (not just create/update), this effect
  // would previously fire — and close the modal — right after
  // one of those unrelated fetches resolved on mount, before
  // the user ever clicked Submit.
  //
  // `justSubmittedRef` guards against that: onClose only runs
  // if handleSubmit actually ran first.

  useEffect(() => {
    if (error) {
      toast.error(error);

      dispatch(clearServicePagesError());

      justSubmittedRef.current = false;
    }

    if (success && message) {
      toast.success(message);

      dispatch(clearServicePagesSuccess());

      if (onClose && justSubmittedRef.current) {
        justSubmittedRef.current = false;

        setTimeout(() => {
          onClose();
        }, 1000);
      }
    }
  }, [
    error,
    success,
    message,
    dispatch,
    onClose,
  ]);

  // =========================================================
  // GENERIC INPUT HANDLER
  // =========================================================

  const handleInputChange = (
    section,
    field,
    value
  ) => {
    setFormData((prev) => ({
      ...prev,

      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  // =========================================================
  // CONTENT
  // =========================================================

  const handleContentUpdate = useCallback(
    (contentData) => {
      setFormData((prev) => {
        if (
          JSON.stringify(prev.content) ===
          JSON.stringify(contentData)
        ) {
          return prev;
        }

        return {
          ...prev,
          content: contentData,
        };
      });
    },
    []
  );

  // =========================================================
  // SEO
  // =========================================================

  const handleSeoUpdate = useCallback(
    (seoData) => {
      setFormData((prev) => ({
        ...prev,
        seo: seoData,
      }));
    },
    []
  );

  // =========================================================
  // INTERNAL LINKS
  // =========================================================

  const handleInternalLinksUpdate =
    useCallback(
      (internalLinksData) => {
        setFormData((prev) => ({
          ...prev,
          internalLinks: internalLinksData,
        }));
      },
      []
    );

  // =========================================================
  // SERVICES
  // =========================================================

  const handleServicesUpdate = useCallback(
    (servicesData) => {
      setFormData((prev) => ({
        ...prev,
        services: servicesData,
      }));
    },
    []
  );

  // =========================================================
  // MAIN VENDORS
  // =========================================================

  const handleMainVendorsUpdate =
    useCallback(
      (mainVendorsData) => {
        setFormData((prev) => ({
          ...prev,
          mainVendors: mainVendorsData,
        }));
      },
      []
    );

  // =========================================================
  // EVENT PACKAGES
  // =========================================================

  const handleEventPackagesFieldChange = (
    field,
    value
  ) => {
    setFormData((prev) => ({
      ...prev,

      eventPackages: {
        ...prev.eventPackages,
        [field]: value,
      },
    }));
  };

  const addEventPackageCard = () => {
    setFormData((prev) => ({
      ...prev,

      eventPackages: {
        ...prev.eventPackages,

        packages: [
          ...prev.eventPackages.packages,

          {
            category: "CORPORATE",
            icon: "",
            title: "",
            description: "",
            eventsCount: "195+ Events",
            durationRange: "30-90 Days",
            startingPrice: "From 2.5L",
            includedServices: "",
            rating: 4.9,
            reviewCount: 230,
            linkedSlugUrl: "", // which page "Explore Packages" navigates to
          },
        ],
      },
    }));
  };

  const updateEventPackageCard = (
    index,
    field,
    value
  ) => {
    setFormData((prev) => {
      const updated = [
        ...prev.eventPackages.packages,
      ];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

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
    setFormData((prev) => ({
      ...prev,

      eventPackages: {
        ...prev.eventPackages,

        packages:
          prev.eventPackages.packages.filter(
            (_, i) => i !== index
          ),
      },
    }));
  };

  // =========================================================
  // BANNER IMAGE
  // =========================================================

  const handleBannerImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (!validTypes.includes(file.type)) {
      toast.error(
        "Please upload a valid image file (JPEG, PNG, GIF, WEBP)"
      );

      return;
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      toast.error(
        "Image size should be less than 5MB"
      );

      return;
    }

    try {
      const previewUrl =
        URL.createObjectURL(file);

      setFormData((prev) => ({
        ...prev,

        basicInfo: {
          ...prev.basicInfo,

          bannerImage: previewUrl,

          bannerImageFile: file,
        },
      }));

      toast.success(
        "Banner image ready for upload"
      );
    } catch (uploadError) {
      toast.error(
        "Failed to process banner image"
      );

      console.error(
        "Banner upload error:",
        uploadError
      );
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

    if (valid.length) {
      setGalleryItems((prev) => [...prev, ...valid]);
    }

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
    if (
      !formData.basicInfo.pageTitle.trim()
    ) {
      toast.error(
        "Page title is required"
      );

      return;
    }

    // Mark that a real submit is in flight — only NOW should a
    // subsequent success flag be allowed to close the modal.
    justSubmittedRef.current = true;

    const formDataToSend = new FormData();

    // =======================================================
    // NORMALIZE LOCATION
    // =======================================================

    /*
     * EMPTY LOCATION = GENERIC PAGE
     *
     * CITY ID = CITY-SPECIFIC PAGE
     */

    const normalizedLocation =
      formData.basicInfo.location &&
      String(
        formData.basicInfo.location
      ).trim()
        ? formData.basicInfo.location
        : null;

    // =======================================================
    // MAIN VENDORS
    // =======================================================

    const otherVendorsWithoutFiles =
      formData.mainVendors.map(
        (section) => ({
          title: section.title || "",

          selectedService:
            section.selectedService || "",

          searchQuery:
            section.searchQuery || "",

          isMain:
            section.isMain || false,

          vendors:
            Array.isArray(section.vendors)
              ? section.vendors.map(
                  (vendor) => {
                    const existingUrls =
                      (
                        vendor.portfolioImages ||
                        []
                      ).filter(
                        (img) =>
                          typeof img ===
                            "string" &&
                          (img.startsWith(
                            "http"
                          ) ||
                            img.startsWith(
                              "data:"
                            ))
                      );

                    return {
                      studioName:
                        vendor.studioName ||
                        "",

                      studioDescription:
                        vendor.studioDescription ||
                        "",

                      eventLocation:
                        vendor.eventLocation ||
                        "",

                      rating:
                        vendor.rating || "",

                      pricing:
                        vendor.pricing || "",

                      area:
                        vendor.area || "",

                      vendorSlug:
                        vendor.vendorSlug ||
                        "",

                      services:
                        Array.isArray(
                          vendor.services
                        )
                          ? vendor.services
                          : [],

                      isPremium:
                        vendor.isPremium ||
                        false,

                      registeredVendor:
                        vendor.registeredVendor ||
                        "",

                      portfolioImages:
                        existingUrls,

                      selected:
                        vendor.selected ||
                        false,
                    };
                  }
                )
              : [],
        })
      );

    // =======================================================
    // EVENT PACKAGES
    // =======================================================

    const packagesWithArrays =
      (
        formData.eventPackages
          .packages || []
      ).map((pkg) => ({
        ...pkg,

        includedServices:
          Array.isArray(
            pkg.includedServices
          )
            ? pkg.includedServices
            : (
                pkg.includedServices ||
                ""
              )
                .split(",")
                .map((item) =>
                  item.trim()
                )
                .filter(Boolean),

        linkedSlugUrl:
          pkg.linkedSlugUrl || "",
      }));

    // =======================================================
    // CONTENT SECTIONS
    // =======================================================

    const normalizedSections =
      (
        formData.content.sections ||
        []
      ).map(
        ({
          tempKey,
          _id,
          ...rest
        }) => {
          const isValidObjectId =
            typeof _id === "string" &&
            /^[a-f\d]{24}$/i.test(
              _id
            );

          return isValidObjectId
            ? {
                _id,
                ...rest,
              }
            : rest;
        }
      );

    // =======================================================
    // GALLERY
    // =======================================================

    const existingGalleryImages = galleryItems
      .filter((img) => !img.file)
      .map((img) => ({ url: img.url, caption: img.caption }));

    const newGalleryFiles = galleryItems.filter((img) => img.file);

    // =======================================================
    // FINAL DATA
    // =======================================================

    const dataToSend = {
      basicInfo: {
        pageTitle:
          formData.basicInfo.pageTitle?.trim() ||
          "",

        slugUrl:
          formData.basicInfo.slugUrl?.trim() ||
          "",

        h1Description:
          formData.basicInfo.h1Description?.trim() ||
          "",

        status:
          formData.basicInfo.status ||
          "Published",

        /*
         * NULL = GENERIC SERVICE PAGE
         *
         * CITY ID = CITY-SPECIFIC PAGE
         */

        location:
          normalizedLocation,

        bannerImage:
          formData.basicInfo
            .bannerImageFile
            ? ""
            : formData.basicInfo
                .bannerImage || "",
      },

      content: {
        mainHeading:
          formData.content.mainHeading ||
          "",

        mainTitle:
          formData.content.mainTitle ||
          "",

        mainDescription:
          formData.content.mainDescription ||
          "",

        subDescription:
          formData.content.subDescription ||
          "",

        sections:
          normalizedSections,
      },

      gallery: {
        sectionTitle: gallerySectionTitle,
        images: existingGalleryImages, // new files appended by backend after upload
      },

      seo:
        formData.seo,

      internalLinks:
        formData.internalLinks,

      services:
        formData.services,

      otherVendors:
        otherVendorsWithoutFiles,

      reviews:
        formData.reviews,

      topSearches:
        formData.topSearches,

      faqs:
        formData.faqs,

      ratingSchema:
        formData.ratingSchema,

      pricingPackages:
        formData.pricingPackages,

      eventPackages: {
        sectionTitle:
          formData.eventPackages
            .sectionTitle || "",

        description:
          formData.eventPackages
            .description || "",

        packages:
          packagesWithArrays,
      },
    };

    console.log(
      "Service page data being sent:",
      dataToSend
    );

    console.log(
      "Service page type:",
      normalizedLocation
        ? "CITY-SPECIFIC"
        : "GENERIC / ALL CITIES"
    );

    // =======================================================
    // APPEND JSON
    // =======================================================

    formDataToSend.append(
      "data",
      JSON.stringify(dataToSend)
    );

    // =======================================================
    // BANNER FILE
    // =======================================================

    if (
      formData.basicInfo
        .bannerImageFile
    ) {
      formDataToSend.append(
        "bannerImage",
        formData.basicInfo
          .bannerImageFile
      );
    }

    // =======================================================
    // GALLERY FILES
    // =======================================================

    newGalleryFiles.forEach((img, i) => {
      formDataToSend.append(`galleryImage${i}`, img.file);
      // caption travels alongside so the backend can match it up
      formDataToSend.append(`galleryCaption${i}`, img.caption || "");
    });

    // =======================================================
    // PORTFOLIO FILES
    // =======================================================

    formData.mainVendors.forEach(
      (section, sectionIndex) => {
        if (
          section.vendors &&
          Array.isArray(
            section.vendors
          )
        ) {
          section.vendors.forEach(
            (
              vendor,
              vendorIndex
            ) => {
              if (
                vendor.portfolioImages &&
                Array.isArray(
                  vendor.portfolioImages
                )
              ) {
                const portfolioFiles =
                  vendor.portfolioImages.filter(
                    (img) =>
                      img instanceof File
                  );

                portfolioFiles.forEach(
                  (
                    file,
                    fileIndex
                  ) => {
                    formDataToSend.append(
                      `otherVendor${sectionIndex}_vendor${vendorIndex}_portfolio${fileIndex}`,
                      file
                    );
                  }
                );
              }
            }
          );
        }
      }
    );

    // =======================================================
    // CREATE / UPDATE
    // =======================================================

    if (
      editMode &&
      servicePageId
    ) {
      dispatch(
        updateServicePage({
          servicePageId,
          servicePageData:
            formDataToSend,
        })
      );
    } else {
      dispatch(
        createServicePage(
          formDataToSend
        )
      );
    }
  };

  // =========================================================
  // CANCEL
  // =========================================================

  const handleCancel = () => {
    if (onClose) {
      onClose();
    }
  };

  // =========================================================
  // CITY DATA
  // =========================================================

  const activeCities =
    Array.isArray(cities)
      ? cities.filter(
          (city) =>
            city.isActive !== false
        )
      : [];

  const selectedCity =
    activeCities.find(
      (city) =>
        city._id ===
        formData.basicInfo.location
    );

  // =========================================================
  // GENERIC PAGE CHECK
  // =========================================================

  const isGenericPage =
    !formData.basicInfo.location;

  // =========================================================
  // RETURN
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

            {/* ================================================== */}
      {/* HEADER — unchanged, current design */}
      {/* ================================================== */}

      <div className="border-b px-4 sm:px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-black">
            {editMode
              ? "Edit Service Page"
              : "Add New Service Page"}
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            {isGenericPage
              ? "Generic page — applies to all cities"
              : `City-specific page — ${
                  selectedCity?.cityName ||
                  "Selected city"
                }`}
          </p>
        </div>

        {isSubmitting && (
          <div className="text-sm text-gray-500">
            Saving...
          </div>
        )}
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
              onClick={() =>
                setActiveTab(tab)
              }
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
        {/* BASIC INFO — trimmed to Page Title + Description only. */}
        {/* Location, Banner Image, Slug/URL and Status moved to  */}
        {/* the "Page Settings" tab below (same formData fields). */}
        {/* ================================================= */}

        {activeTab === "Basic Info" && (
          <div className="space-y-6">

            {/* PAGE TITLE */}

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Page Title (H1)
                <span className="text-red-500">
                  *
                </span>
              </label>

              <input
                type="text"
                placeholder="Enter page title"
                value={
                  formData.basicInfo
                    .pageTitle
                }
                onChange={(e) =>
                  handleInputChange(
                    "basicInfo",
                    "pageTitle",
                    e.target.value
                  )
                }
                className="w-full px-4 py-2.5 border border-black focus:outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 text-sm"
                disabled={
                  isSubmitting
                }
              />

              <div className="text-right text-xs text-gray-500 mt-1">
                {
                  formData.basicInfo
                    .pageTitle
                    .length
                }
                /100
              </div>
            </div>

            {/* DESCRIPTION */}

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Description
              </label>

              <textarea
                value={
                  formData.basicInfo
                    .h1Description
                }
                onChange={(e) =>
                  handleInputChange(
                    "basicInfo",
                    "h1Description",
                    e.target.value
                  )
                }
                rows={6}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                disabled={
                  isSubmitting
                }
              />

              <div className="text-right text-xs text-gray-500 mt-1">
                {
                  formData.basicInfo
                    .h1Description
                    .length
                }
                /300
              </div>
            </div>
          </div>
        )}

        {/* ================================================= */}
        {/* PAGE SETTINGS — everything that used to live in    */}
        {/* Basic Info besides title/description: location,    */}
        {/* banner image, slug/URL, and status.                */}
        {/* ================================================= */}

        {activeTab === "Page Settings" && (
          <div className="space-y-6">

            {/* LOCATION */}

            <div className="w-full sm:w-64">
              <label className="block text-sm font-medium text-black mb-2">
                Location
                <span className="text-gray-400 text-xs ml-1">
                  (Optional)
                </span>
              </label>

              {citiesLoading ? (
                <div className="w-full px-4 py-2.5 border border-black bg-gray-100">
                  Loading cities...
                </div>
              ) : (
                <select
                  value={
                    formData.basicInfo
                      .location || ""
                  }
                  onChange={(e) =>
                    handleInputChange(
                      "basicInfo",
                      "location",
                      e.target.value
                    )
                  }
                  className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                  disabled={
                    isSubmitting
                  }
                >
                  <option value="">
                    Generic / All Cities
                  </option>

                  {activeCities.length >
                    0 &&
                    activeCities.map(
                      (city) => (
                        <option
                          key={
                            city._id
                          }
                          value={
                            city._id
                          }
                        >
                          {city.cityName ||
                            city.name ||
                            "Unnamed City"}
                        </option>
                      )
                    )}
                </select>
              )}

              {!citiesLoading &&
                activeCities.length ===
                  0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    No active cities
                    found. You can
                    still create a
                    generic service
                    page.
                  </p>
                )}

              <div
                className={`text-xs mt-2 ${
                  isGenericPage
                    ? "text-blue-600"
                    : "text-purple-600"
                }`}
              >
                {isGenericPage
                  ? "✓ This page will apply to all cities"
                  : `✓ This page is for ${
                      selectedCity?.cityName ||
                      "selected city"
                    }`}
              </div>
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
                    onChange={
                      handleBannerImageUpload
                    }
                    className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                    disabled={
                      isSubmitting
                    }
                  />

                  <p className="text-xs text-gray-500 mt-1">
                    Recommended size:
                    1920x600px, Max
                    size: 5MB
                  </p>
                </div>

                {formData.basicInfo
                  .bannerImage && (
                  <div className="relative w-24 h-16 flex-shrink-0">
                    <img
                      src={
                        formData
                          .basicInfo
                          .bannerImage
                      }
                      alt="Banner Preview"
                      className="w-full h-full object-cover rounded border"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setFormData(
                          (prev) => ({
                            ...prev,

                            basicInfo: {
                              ...prev.basicInfo,

                              bannerImage:
                                "",

                              bannerImageFile:
                                null,
                            },
                          })
                        );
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
                placeholder="/best-photographer-marathalli"
                value={
                  formData.basicInfo
                    .slugUrl
                }
                onChange={(e) =>
                  handleInputChange(
                    "basicInfo",
                    "slugUrl",
                    e.target.value
                  )
                }
                className="w-full px-4 py-2.5 border border-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                disabled={
                  isSubmitting
                }
              />

              {formData.basicInfo
                .slugUrl && (
                <div className="text-xs text-gray-500 mt-1 break-all">
                  Frontend URL: /
                  {formData.basicInfo.slugUrl.replace(
                    /^\//,
                    ""
                  )}
                </div>
              )}
            </div>

            {/* ================================================= */}
            {/* STATUS */}
            {/* ================================================= */}

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full">
              <label className="block text-sm font-medium text-black">
                Status
              </label>

              <select
                value={
                  formData.basicInfo
                    .status
                }
                onChange={(e) =>
                  handleInputChange(
                    "basicInfo",
                    "status",
                    e.target.value
                  )
                }
                className="w-full sm:w-96 px-4 py-2 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                disabled={
                  isSubmitting
                }
              >
                <option value="Published">
                  Published
                </option>

                <option value="Draft">
                  Draft
                </option>

                <option value="Inactive">
                  Inactive
                </option>
              </select>
            </div>
          </div>
        )}

        {/* ================================================= */}
        {/* CONTENT */}
        {/* ================================================= */}

        {activeTab === "Content" && (
          <Content
            contentData={
              formData.content
            }
            onUpdate={
              handleContentUpdate
            }
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* GALLERY */}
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
            onUpdate={
              handleSeoUpdate
            }
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* INTERNAL LINKS */}
        {/* ================================================= */}

        {activeTab ===
          "Internal Links" && (
          <InternalLinks
            internalLinksData={
              formData.internalLinks
            }
            onUpdate={
              handleInternalLinksUpdate
            }
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* SERVICES */}
        {/* ================================================= */}

        {activeTab === "Services" && (
          <ServiceSubServices
            servicesData={
              formData.services
            }
            onUpdate={
              handleServicesUpdate
            }
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* MAIN VENDORS */}
        {/* ================================================= */}

        {activeTab ===
          "Main Vendors" && (
          <MainVendors
            otherVendorsData={
              formData.mainVendors
            }
            onUpdate={
              handleMainVendorsUpdate
            }
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* REVIEWS */}
        {/* ================================================= */}

        {activeTab === "Reviews" && (
          <Reviews
            reviewsData={
              formData.reviews
            }
            onUpdate={(
              reviewsData
            ) => {
              setFormData(
                (prev) => ({
                  ...prev,

                  reviews:
                    reviewsData,
                })
              );
            }}
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* PRICING PACKAGES */}
        {/* ================================================= */}

        {activeTab ===
          "Pricing Packages" && (
          <ServicePricingPackages
            pricingPackagesData={
              formData.pricingPackages
            }
            onUpdate={(
              pricingPackagesData
            ) => {
              setFormData(
                (prev) => ({
                  ...prev,

                  pricingPackages:
                    pricingPackagesData,
                })
              );
            }}
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* EVENT PACKAGES */}
        {/* ================================================= */}

        {activeTab ===
          "Event Packages" && (
          <div className="space-y-6">

            {/* SECTION CONTENT */}

            <div className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4">

              <h3 className="text-lg font-semibold text-black">
                Event Packages
                Section
              </h3>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Section Title
                </label>

                <input
                  type="text"
                  value={
                    formData
                      .eventPackages
                      .sectionTitle
                  }
                  onChange={(e) =>
                    handleEventPackagesFieldChange(
                      "sectionTitle",
                      e.target.value
                    )
                  }
                  placeholder="Find the Perfect Event Planning Solution"
                  className="w-full px-4 py-2 border border-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  disabled={
                    isSubmitting
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Section Description
                </label>

                <textarea
                  rows={3}
                  value={
                    formData
                      .eventPackages
                      .description
                  }
                  onChange={(e) =>
                    handleEventPackagesFieldChange(
                      "description",
                      e.target.value
                    )
                  }
                  placeholder="Whether you're planning a wedding, birthday celebration, corporate conference..."
                  className="w-full px-4 py-2 border border-black text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                  disabled={
                    isSubmitting
                  }
                />
              </div>
            </div>

            {/* PACKAGE HEADER */}

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">

              <h3 className="text-lg font-semibold text-black">
                Event Package
                Cards
              </h3>

              <button
                type="button"
                onClick={
                  addEventPackageCard
                }
                className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 w-full sm:w-auto"
                disabled={
                  isSubmitting
                }
              >
                + Add Package Card
              </button>
            </div>

            {/* EMPTY */}

            {formData.eventPackages
              .packages.length ===
              0 && (
              <p className="text-sm text-gray-500">
                No package cards
                added yet.
              </p>
            )}

            {/* PACKAGE CARDS */}

            {formData.eventPackages.packages.map(
              (pkg, index) => (
                <div
                  key={index}
                  className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4 relative"
                >

                  <button
                    type="button"
                    onClick={() =>
                      removeEventPackageCard(
                        index
                      )
                    }
                    className="absolute top-3 right-3 text-red-500 text-sm hover:underline"
                    disabled={
                      isSubmitting
                    }
                  >
                    Remove
                  </button>

                  {/* CATEGORY + TITLE */}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Category
                        Badge
                      </label>

                      <input
                        type="text"
                        placeholder="CORPORATE or WEDDING"
                        value={
                          pkg.category ||
                          ""
                        }
                        onChange={(e) =>
                          updateEventPackageCard(
                            index,
                            "category",
                            e.target
                              .value
                          )
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={
                          isSubmitting
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Card Title
                      </label>

                      <input
                        type="text"
                        placeholder="e.g. Product Launch Events"
                        value={
                          pkg.title ||
                          ""
                        }
                        onChange={(e) =>
                          updateEventPackageCard(
                            index,
                            "title",
                            e.target
                              .value
                          )
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={
                          isSubmitting
                        }
                      />
                    </div>
                  </div>

                  {/* DESCRIPTION */}

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Description
                    </label>

                    <textarea
                      value={
                        pkg.description ||
                        ""
                      }
                      onChange={(e) =>
                        updateEventPackageCard(
                          index,
                          "description",
                          e.target
                            .value
                        )
                      }
                      rows={2}
                      className="w-full px-3 py-2 border border-black text-sm resize-none"
                      disabled={
                        isSubmitting
                      }
                    />
                  </div>

                  {/* EVENT / DURATION / PRICE */}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                    <input
                      type="text"
                      placeholder="195+ Events"
                      value={
                        pkg.eventsCount ||
                        ""
                      }
                      onChange={(e) =>
                        updateEventPackageCard(
                          index,
                          "eventsCount",
                          e.target
                            .value
                        )
                      }
                      className="border border-black p-2 text-sm"
                      disabled={
                        isSubmitting
                      }
                    />

                    <input
                      type="text"
                      placeholder="30-90 Days"
                      value={
                        pkg.durationRange ||
                        ""
                      }
                      onChange={(e) =>
                        updateEventPackageCard(
                          index,
                          "durationRange",
                          e.target
                            .value
                        )
                      }
                      className="border border-black p-2 text-sm"
                      disabled={
                        isSubmitting
                      }
                    />

                    <input
                      type="text"
                      placeholder="From 2.5L"
                      value={
                        pkg.startingPrice ||
                        ""
                      }
                      onChange={(e) =>
                        updateEventPackageCard(
                          index,
                          "startingPrice",
                          e.target
                            .value
                        )
                      }
                      className="border border-black p-2 text-sm"
                      disabled={
                        isSubmitting
                      }
                    />
                  </div>

                  {/* INCLUDED SERVICES */}

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Included Services
                      (comma separated)
                    </label>

                    <input
                      type="text"
                      placeholder="Photography, Decoration, Catering, AV Systems"
                      value={
                        Array.isArray(
                          pkg.includedServices
                        )
                          ? pkg.includedServices.join(
                              ", "
                            )
                          : pkg.includedServices ||
                            ""
                      }
                      onChange={(e) =>
                        updateEventPackageCard(
                          index,
                          "includedServices",
                          e.target
                            .value
                        )
                      }
                      className="w-full px-3 py-2 border border-black text-sm"
                      disabled={
                        isSubmitting
                      }
                    />
                  </div>

                  {/* RATING + REVIEW COUNT */}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Rating
                      </label>

                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={
                          pkg.rating ??
                          ""
                        }
                        onChange={(e) =>
                          updateEventPackageCard(
                            index,
                            "rating",
                            e.target
                              .value ===
                              ""
                              ? ""
                              : parseFloat(
                                  e.target
                                    .value
                                )
                          )
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={
                          isSubmitting
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Review Count
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={
                          pkg.reviewCount ??
                          ""
                        }
                        onChange={(e) =>
                          updateEventPackageCard(
                            index,
                            "reviewCount",
                            parseInt(
                              e.target
                                .value,
                              10
                            ) || 0
                          )
                        }
                        className="w-full px-3 py-2 border border-black text-sm"
                        disabled={
                          isSubmitting
                        }
                      />
                    </div>
                  </div>

                  {/* EXPLORE PACKAGES LINK */}

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      "Explore Packages" Links To
                      <span className="text-gray-400 text-xs ml-1">
                        (which page this card's button opens)
                      </span>
                    </label>

                    <select
                      value={
                        pkg.linkedSlugUrl || ""
                      }
                      onChange={(e) =>
                        updateEventPackageCard(
                          index,
                          "linkedSlugUrl",
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-2 border border-black text-sm bg-white"
                      disabled={
                        isSubmitting
                      }
                    >
                      <option value="">
                        — Not linked yet —
                      </option>

                      {linkablePages.map((page) => (
                        <option
                          key={page._id}
                          value={page.basicInfo.slugUrl}
                        >
                          {page.basicInfo?.pageTitle ||
                            "Untitled"}{" "}
                          (/{page.basicInfo.slugUrl})
                        </option>
                      ))}
                    </select>

                    {!pkg.linkedSlugUrl && (
                      <p className="text-xs text-amber-600 mt-1">
                        No page linked — the button will be
                        disabled on the live site until you
                        pick one.
                      </p>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* ================================================= */}
        {/* FAQS */}
        {/* ================================================= */}

        {activeTab === "FAQs" && (
          <Faqs
            faqsData={
              formData.faqs
            }
            onUpdate={(
              faqsData
            ) => {
              setFormData(
                (prev) => ({
                  ...prev,

                  faqs:
                    faqsData,
                })
              );
            }}
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* RATING SCHEMA */}
        {/* ================================================= */}

        {activeTab ===
          "Rating Schema" && (
          <RatingSchema
            ratingSchemaData={
              formData.ratingSchema
            }
            defaultType="Service"
            onUpdate={(
              ratingSchemaData
            ) => {
              setFormData(
                (prev) => ({
                  ...prev,

                  ratingSchema:
                    ratingSchemaData,
                })
              );
            }}
            disabled={
              isSubmitting
            }
          />
        )}

        {/* ================================================= */}
        {/* TOP SEARCHES */}
        {/* ================================================= */}

        {activeTab ===
          "Top Searches" && (
          <div className="space-y-6">

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Top Searches
                (Separate with
                Comma)
              </label>

              <textarea
                value={
                  formData.topSearches.join(
                    "\n"
                  )
                }
                onChange={(e) => {
                  const searches =
                    e.target.value
                      .split("\n")
                      .map(
                        (item) =>
                          item.trim()
                      )
                      .filter(
                        Boolean
                      );

                  setFormData(
                    (prev) => ({
                      ...prev,

                      topSearches:
                        searches,
                    })
                  );
                }}
                rows={8}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
                disabled={
                  isSubmitting
                }
                placeholder="Enter top searches, one per line"
              />

              <div className="text-right text-xs text-gray-500 mt-1">
                {
                  formData
                    .topSearches
                    .length
                }{" "}
                searches added
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================================================== */}
      {/* FOOTER — unchanged */}
      {/* ================================================== */}

      <div className="border-t px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-end gap-3">

        {/* CANCEL */}

        <button
          type="button"
          onClick={
            handleCancel
          }
          disabled={
            isSubmitting
          }
          className="px-6 py-2.5 border border-black font-medium text-black hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>

        {/* SUBMIT */}

        <button
          type="button"
          onClick={
            handleSubmit
          }
          disabled={
            isSubmitting
          }
          className="px-6 py-2.5 bg-gray-900 text-white font-medium hover:bg-gray-800 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <svg
                className="w-4 h-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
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

              {editMode
                ? "Updating..."
                : "Creating..."}
            </>
          ) : (
            <>
              {editMode
                ? "Update Service Page"
                : "Create Service Page"}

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

export default AddNewServicePage;