import { resolveImageUrl } from "../../utils/imageUrl";
// [ADMIN]
// phozt-admin/src/pages/PagesManagement/AddNewHomePage.jsx

import React, {
  useState,
  useEffect,
  useCallback,
} from "react";

import { useDispatch, useSelector } from "react-redux";

import Content from "../../components/Page HomePage/Content";
import Seo from "../../components/Page HomePage/Seo";
import Blocks from "../../components/Page HomePage/Blocks";
import InternalLinks from "../../components/Page HomePage/InternalLinks";
import OtherVendors from "../../components/Page HomePage/OtherVendors";
import Reviews from "../../components/Page HomePage/Reviews";
import Faqs from "../../components/Page HomePage/Faqs";
import RatingSchema from "../../components/Page HomePage/RatingSchema";

import {
  createHomePage,
  updateHomePage,
  clearHomePagesError,
  clearHomePagesSuccess,
  fetchHomePageById,
} from "../../redux/homePageSlice";

import { fetchCities } from "../../redux/citiesSlice";

import { toast } from "react-toastify";

const AddNewHomePage = ({
  onClose,
  editMode = false,
  homePageId = null,
}) => {
  const dispatch = useDispatch();

  // =========================================================
  // REDUX STATE
  // =========================================================

  const {
    loading,
    error,
    success,
    message,
    currentHomePage,
  } = useSelector((state) => state.homepages);

  const {
    cities,
    loading: citiesLoading,
  } = useSelector((state) => state.cities);

  // =========================================================
  // ACTIVE TAB
  // =========================================================

  const [activeTab, setActiveTab] = useState("Basic Info");

  // =========================================================
  // FORM DATA
  // =========================================================

  const [formData, setFormData] = useState({
    basicInfo: {
      pageTitle: "",
      slugUrl: "",
      h1Description: "",
      location: "",
      parentPage: "",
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

    blocks: [],

    internalLinks: {
      blockName: "",
      urls: [],
      linkBlocks: [],
    },

    otherVendors: [],

    reviews: [],

    topSearches: [],

    faqs: [],

    ratingSchema: {
      enabled: true,
      schemaType: "LocalBusiness",
      itemName: "",
      description: "",
      ratingValue: "",
      reviewCount: "",
      bestRating: 5,
      worstRating: 1,
    },
  });

  // =========================================================
  // TABS
  // =========================================================

  const tabs = [
    "Basic Info",
    "Content",
    "SEO",
    "Blocks",
    "Internal Links",
    "Other Vendors",
    "Reviews",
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
  // LOAD HOME PAGE FOR EDITING
  // =========================================================

  useEffect(() => {
    if (!editMode || !homePageId) {
      return;
    }

    if (
      !currentHomePage ||
      currentHomePage._id !== homePageId
    ) {
      dispatch(fetchHomePageById(homePageId));
      return;
    }

    if (currentHomePage._id === homePageId) {
      setFormData({
        basicInfo: {
          pageTitle:
            currentHomePage.basicInfo?.pageTitle || "",

          slugUrl:
            currentHomePage.basicInfo?.slugUrl || "",

          h1Description:
            currentHomePage.basicInfo?.h1Description || "",

          /*
           * Empty location means:
           * Generic / All Cities
           */
          location:
            currentHomePage.basicInfo?.location || "",

          parentPage:
            currentHomePage.basicInfo?.parentPage || "",

          status:
            currentHomePage.basicInfo?.status ||
            "Published",

          bannerImage:
            currentHomePage.basicInfo?.bannerImage || "",

          bannerImageFile: null,
        },

        content: {
          mainHeading:
            currentHomePage.content?.mainHeading || "",

          mainTitle:
            currentHomePage.content?.mainTitle || "",

          mainDescription:
            currentHomePage.content?.mainDescription || "",

          subDescription:
            currentHomePage.content?.subDescription || "",

          sections:
            currentHomePage.content?.sections || [],
        },

        seo:
          currentHomePage.seo || {
            metaTitle: "",
            metaDescription: "",
            focusedKeyword: "",
          },

        blocks:
          currentHomePage.blocks || [],

        internalLinks:
          currentHomePage.internalLinks || {
            blockName: "",
            urls: [],
            linkBlocks: [],
          },

        otherVendors:
          currentHomePage.otherVendors || [],

        reviews:
          currentHomePage.reviews || [],

        topSearches:
          currentHomePage.topSearches || [],

        faqs:
          currentHomePage.faqs || [],

        ratingSchema:
          currentHomePage.ratingSchema || {
            enabled: true,
            schemaType: "LocalBusiness",
            itemName: "",
            description: "",
            ratingValue: "",
            reviewCount: "",
            bestRating: 5,
            worstRating: 1,
          },
      });
    }
  }, [
    editMode,
    homePageId,
    currentHomePage,
    dispatch,
  ]);

  // =========================================================
  // SUCCESS / ERROR
  // =========================================================

  useEffect(() => {
    if (error) {
      toast.error(error);

      dispatch(clearHomePagesError());
    }

    if (success && message) {
      toast.success(message);

      dispatch(clearHomePagesSuccess());

      if (onClose) {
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
      setFormData((prev) => ({
        ...prev,
        content: contentData,
      }));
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
  // BLOCKS
  // =========================================================

  const handleBlocksUpdate = useCallback(
    (blocksData) => {
      setFormData((prev) => ({
        ...prev,
        blocks: blocksData,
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
  // OTHER VENDORS
  // =========================================================

  const handleOtherVendorsUpdate =
    useCallback(
      (otherVendorsData) => {
        setFormData((prev) => ({
          ...prev,
          otherVendors: otherVendorsData,
        }));
      },
      []
    );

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
  // SUBMIT
  // =========================================================

  const handleSubmit = () => {
    console.log(
      "=== SUBMIT BUTTON CLICKED ==="
    );

    console.log(
      "Edit Mode:",
      editMode
    );

    console.log(
      "Home Page ID:",
      homePageId
    );

    console.log(
      "Current Form Data:",
      formData
    );

    // =======================================================
    // VALIDATION
    // =======================================================

    if (
      !formData.basicInfo.pageTitle.trim()
    ) {
      toast.error(
        "Page title is required"
      );

      return;
    }

    // =======================================================
    // FORM DATA
    // =======================================================

    const formDataToSend =
      new FormData();

    // =======================================================
    // BLOCKS
    // =======================================================

    const blocksWithoutFiles =
      formData.blocks.map((block) => {
        const {
          imageFile,
          ...blockWithoutFile
        } = block;

        return blockWithoutFile;
      });

    // =======================================================
    // OTHER VENDORS
    // =======================================================

    const otherVendorsWithoutFiles =
      formData.otherVendors.map(
        (section) => ({
          ...section,

          vendors:
            section.vendors
              ? section.vendors.map(
                  (vendor) => ({
                    ...vendor,

                    portfolioImages:
                      vendor.portfolioImages
                        ? vendor.portfolioImages.filter(
                            (img) =>
                              typeof img ===
                              "string"
                          )
                        : [],
                  })
                )
              : [],
        })
      );

    // =======================================================
    // LOCATION
    // =======================================================

    /*
     * EMPTY LOCATION
     * = GENERIC / ALL CITIES
     *
     * CITY ID
     * = CITY SPECIFIC
     */

    const normalizedLocation =
      formData.basicInfo.location &&
      String(
        formData.basicInfo.location
      ).trim()
        ? formData.basicInfo.location
        : null;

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

        /*
         * IMPORTANT:
         *
         * null = generic page
         * city ID = city-specific page
         */

        location:
          normalizedLocation,

        parentPage:
          formData.basicInfo.parentPage ||
          "",

        status:
          formData.basicInfo.status ||
          "Published",

        bannerImage:
          formData.basicInfo
            .bannerImageFile
            ? ""
            : formData.basicInfo
                .bannerImage || "",
      },

      content:
        formData.content,

      seo:
        formData.seo,

      blocks:
        blocksWithoutFiles,

      internalLinks:
        formData.internalLinks,

      otherVendors:
        otherVendorsWithoutFiles,

      /*
       * IMPORTANT:
       * Always send reviews.
       */
      reviews:
        Array.isArray(
          formData.reviews
        )
          ? formData.reviews
          : [],

      topSearches:
        Array.isArray(
          formData.topSearches
        )
          ? formData.topSearches
          : [],

      /*
       * IMPORTANT:
       * Always send FAQs.
       */
      faqs:
        Array.isArray(
          formData.faqs
        )
          ? formData.faqs
          : [],

      ratingSchema:
        formData.ratingSchema,
    };

    console.log(
      "📦 Data To Send:",
      dataToSend
    );

    console.log(
      "📍 Page Type:",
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
    // BANNER IMAGE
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
    // BLOCK IMAGES
    // =======================================================

    formData.blocks.forEach(
      (block, index) => {
        if (block.imageFile) {
          formDataToSend.append(
            `blockImage${index}`,
            block.imageFile
          );
        }
      }
    );

    // =======================================================
    // OTHER VENDOR PORTFOLIO IMAGES
    // =======================================================

    formData.otherVendors.forEach(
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
    // UPDATE / CREATE
    // =======================================================

    if (
      editMode &&
      homePageId
    ) {
      console.log(
        "🔄 Updating Home Page..."
      );

      dispatch(
        updateHomePage({
          homePageId,
          homePageData:
            formDataToSend,
        })
      );
    } else {
      console.log(
        "➕ Creating Home Page..."
      );

      dispatch(
        createHomePage(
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
  // GENERIC PAGE
  // =========================================================

  const isGenericPage =
    !formData.basicInfo.location;

  // =========================================================
  // RETURN
  // =========================================================

  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        bg-black/50
        flex
        items-center
        justify-center
        p-3
        sm:p-4
      "
      onClick={handleCancel}
    >
      {/* ================================================== */}
      {/* MAIN MODAL */}
      {/* ================================================== */}

      <div
        className="
          bg-white
          shadow-2xl
          w-full
          max-w-5xl
          h-auto
          max-h-[95vh]
          sm:max-h-[92vh]
          flex
          flex-col
          overflow-hidden
          rounded-lg
        "
        onClick={(e) =>
          e.stopPropagation()
        }
      >
        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div
          className="
            border-b
            px-4
            sm:px-6
            py-4
            flex
            items-center
            justify-between
            flex-shrink-0
          "
        >
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-black">
              {editMode
                ? "Edit Home Page"
                : "Add New Home Page"}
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

          <div className="flex items-center gap-3">
            {loading && (
              <div className="text-sm text-gray-500">
                Saving...
              </div>
            )}

            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="
                text-gray-500
                hover:text-black
                text-2xl
                leading-none
                disabled:opacity-50
              "
            >
              ×
            </button>
          </div>
        </div>

        {/* ================================================== */}
        {/* TABS */}
        {/* ================================================== */}

        <div className="border-b bg-white flex-shrink-0">
          <div className="flex px-4 sm:px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() =>
                  setActiveTab(tab)
                }
                className={`
                  px-3
                  sm:px-4
                  py-3
                  text-sm
                  font-medium
                  whitespace-nowrap
                  transition-colors
                  ${
                    activeTab === tab
                      ? "text-purple-600 border-b-2 border-purple-600"
                      : "text-black hover:text-purple-600"
                  }
                `}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* ================================================== */}
        {/* SCROLLABLE FORM */}
        {/* ================================================== */}

        <div
          className="
            flex-1
            overflow-y-auto
            p-4
            sm:p-6
            min-h-0
          "
        >
          {/* ================================================= */}
          {/* BASIC INFO */}
          {/* ================================================= */}

          {activeTab ===
            "Basic Info" && (
            <div className="space-y-6">
              {/* PAGE TITLE + LOCATION */}

              <div className="flex flex-col sm:flex-row gap-6">
                {/* PAGE TITLE */}

                <div className="flex-1">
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
                      formData
                        .basicInfo
                        .pageTitle
                    }
                    onChange={(e) =>
                      handleInputChange(
                        "basicInfo",
                        "pageTitle",
                        e.target.value
                      )
                    }
                    className="
                      w-full
                      px-4
                      py-2.5
                      border
                      border-black
                      focus:outline-none
                      focus:ring-2
                      focus:ring-purple-500
                      text-sm
                    "
                    disabled={loading}
                  />

                  <div className="text-right text-xs text-gray-500 mt-1">
                    {
                      formData
                        .basicInfo
                        .pageTitle
                        .length
                    }
                    /100
                  </div>
                </div>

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
                        formData
                          .basicInfo
                          .location || ""
                      }
                      onChange={(e) =>
                        handleInputChange(
                          "basicInfo",
                          "location",
                          e.target.value
                        )
                      }
                      className="
                        w-full
                        px-4
                        py-2.5
                        border
                        border-black
                        focus:outline-none
                        focus:ring-2
                        focus:ring-purple-500
                        text-sm
                        bg-white
                      "
                      disabled={loading}
                    >
                      {/* IMPORTANT:
                          Empty value = Generic */}
                      <option value="">
                        Generic / All Cities
                      </option>

                      {activeCities.map(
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
                        generic page.
                      </p>
                    )}

                  <div
                    className={`
                      text-xs
                      mt-2
                      ${
                        isGenericPage
                          ? "text-blue-600"
                          : "text-purple-600"
                      }
                    `}
                  >
                    {isGenericPage
                      ? "✓ This page will apply to all cities"
                      : `✓ This page is for ${
                          selectedCity?.cityName ||
                          "selected city"
                        }`}
                  </div>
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
                      className="
                        w-full
                        px-4
                        py-2.5
                        border
                        border-black
                        focus:outline-none
                        focus:ring-2
                        focus:ring-purple-500
                        text-sm
                        file:mr-4
                        file:py-2
                        file:px-4
                        file:border-0
                        file:text-sm
                        file:font-semibold
                        file:bg-gray-100
                        file:text-gray-700
                        hover:file:bg-gray-200
                      "
                      disabled={loading}
                    />

                    <p className="text-xs text-gray-500 mt-1">
                      Recommended size:
                      1920x600px, Max
                      size: 5MB
                    </p>
                  </div>

                  {formData
                    .basicInfo
                    .bannerImage && (
                    <div className="relative w-24 h-16 flex-shrink-0">
                      <img
                        src={resolveImageUrl(
                          formData
                            .basicInfo
                            .bannerImage
                        )}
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
                        className="
                          absolute
                          -top-2
                          -right-2
                          bg-red-500
                          text-white
                          rounded-full
                          w-6
                          h-6
                          flex
                          items-center
                          justify-center
                          text-xs
                          hover:bg-red-600
                        "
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
                    formData
                      .basicInfo
                      .slugUrl
                  }
                  onChange={(e) =>
                    handleInputChange(
                      "basicInfo",
                      "slugUrl",
                      e.target.value
                    )
                  }
                  className="
                    w-full
                    px-4
                    py-2.5
                    border
                    border-black
                    placeholder:text-gray-400
                    focus:outline-none
                    focus:ring-2
                    focus:ring-purple-500
                    text-sm
                  "
                  disabled={loading}
                />
              </div>

              {/* ================================================= */}
              {/* H1 DESCRIPTION */}
              {/* ================================================= */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Description For H1
                </label>

                <textarea
                  value={
                    formData
                      .basicInfo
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
                  className="
                    w-full
                    px-4
                    py-2.5
                    border
                    border-black
                    focus:outline-none
                    focus:ring-2
                    focus:ring-purple-500
                    text-sm
                    resize-none
                  "
                  disabled={loading}
                />

                <div className="text-right text-xs text-gray-500 mt-1">
                  {
                    formData
                      .basicInfo
                      .h1Description
                      .length
                  }
                  /300
                </div>
              </div>

              {/* ================================================= */}
              {/* STATUS */}
              {/* ================================================= */}

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                <label className="block text-sm font-medium text-black">
                  Status
                </label>

                <select
                  value={
                    formData
                      .basicInfo
                      .status
                  }
                  onChange={(e) =>
                    handleInputChange(
                      "basicInfo",
                      "status",
                      e.target.value
                    )
                  }
                  className="
                    w-full
                    sm:w-96
                    px-4
                    py-2
                    border
                    border-black
                    focus:outline-none
                    focus:ring-2
                    focus:ring-purple-500
                    text-sm
                    bg-white
                  "
                  disabled={loading}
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

          {activeTab ===
            "Content" && (
            <Content
              contentData={
                formData.content
              }
              onUpdate={
                handleContentUpdate
              }
              disabled={loading}
            />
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
              disabled={loading}
            />
          )}

          {/* ================================================= */}
          {/* BLOCKS */}
          {/* ================================================= */}

          {activeTab ===
            "Blocks" && (
            <Blocks
              blocksData={
                formData.blocks
              }
              onUpdate={
                handleBlocksUpdate
              }
              disabled={loading}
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
              disabled={loading}
            />
          )}

          {/* ================================================= */}
          {/* OTHER VENDORS */}
          {/* ================================================= */}

          {activeTab ===
            "Other Vendors" && (
            <OtherVendors
              otherVendorsData={
                formData.otherVendors
              }
              onUpdate={
                handleOtherVendorsUpdate
              }
              disabled={loading}
            />
          )}

          {/* ================================================= */}
          {/* REVIEWS */}
          {/* ================================================= */}

          {activeTab ===
            "Reviews" && (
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
              disabled={loading}
            />
          )}

          {/* ================================================= */}
          {/* FAQS */}
          {/* ================================================= */}

          {activeTab ===
            "FAQs" && (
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
              disabled={loading}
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
              defaultType="LocalBusiness"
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
              disabled={loading}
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
                  className="
                    w-full
                    px-4
                    py-2.5
                    border
                    border-black
                    focus:outline-none
                    focus:ring-2
                    focus:ring-purple-500
                    text-sm
                    resize-none
                  "
                  disabled={loading}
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
        {/* FOOTER */}
        {/* ================================================== */}

        <div
          className="
            border-t
            px-4
            sm:px-6
            py-4
            flex
            flex-col
            sm:flex-row
            justify-end
            gap-3
            flex-shrink-0
            bg-white
          "
        >
          {/* CANCEL */}

          <button
            type="button"
            onClick={
              handleCancel
            }
            disabled={loading}
            className="
              px-6
              py-2.5
              border
              border-black
              font-medium
              text-black
              hover:bg-gray-50
              text-sm
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            Cancel
          </button>

          {/* SUBMIT */}

          <button
            type="button"
            onClick={
              handleSubmit
            }
            disabled={loading}
            className="
              px-6
              py-2.5
              bg-gray-900
              text-white
              font-medium
              hover:bg-gray-800
              text-sm
              flex
              items-center
              justify-center
              gap-2
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            {loading ? (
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
                  ? "Update Page"
                  : "Create Page"}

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