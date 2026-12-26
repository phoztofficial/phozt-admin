import { resolveImageUrl } from "../../utils/imageUrl";
// [ADMIN]
// phozt-admin/src/pages/PagesManagement/AddNewServicePage.jsx

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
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

const VALID_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// =========================================================
// DEFAULT MAIN LINKS CITY
//
// Used so the Main Links tab isn't empty/odd when the admin
// first opens it — Bangalore is pre-selected automatically
// (falling back to the first active city if Bangalore isn't
// in the list). This never overrides a saved selection or a
// manual admin choice — it only fills in when nothing is
// selected yet.
// =========================================================

const DEFAULT_MAIN_LINKS_CITY_NAME = "bangalore";

const AddNewServicePage = ({
  onClose,
  editMode = false,
  servicePageId = null,
}) => {
  const dispatch = useDispatch();

  // =========================================================
  // REDUX
  // =========================================================

  const {
    loadingAction,
    error,
    success,
    message,
    currentServicePage,
    servicePages,
  } = useSelector((state) => state.servicepages);

  const {
    cities,
    loading: citiesLoading,
  } = useSelector((state) => state.cities);

  const isSubmitting = loadingAction;

  // =========================================================
  // SUBMIT GUARD
  // =========================================================

  const justSubmittedRef = useRef(false);

  // =========================================================
  // ACTIVE TAB
  // =========================================================

  const [activeTab, setActiveTab] = useState("Basic Info");

  // =========================================================
  // MAIN LINKS CITY
  // =========================================================

  const [mainLinksCityId, setMainLinksCityId] = useState("");

  // =========================================================
  // URL DRAFTS
  //
  // IMPORTANT:
  //
  // Key:
  // `${packageIndex}_${cityId}`
  //
  // Example:
  //
  // 0_64abc123
  //
  // This means:
  // Service Card index 0
  // City 64abc123
  // =========================================================

  const [linkUrlSelections, setLinkUrlSelections] =
    useState({});

  // =========================================================
  // FORM DATA
  // =========================================================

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

    services: [],

    mainLinks: [],

    mainVendors: [],
    reviews: [],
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
  // TABS
  // =========================================================

  const tabs = [
    "Basic Info",
    "Page Settings",
    "Content",
    "SEO",
    "Internal Links",
    "Main Links",
    "Main Vendors",
    "Reviews",
    "Pricing Packages",
    "Service Cards",
    "FAQs",
    "Rating Schema",
  ];

  // =========================================================
  // FETCH CITIES
  // =========================================================

  useEffect(() => {
    dispatch(fetchCities());
  }, [dispatch]);

  // =========================================================
  // FETCH ALL SERVICE PAGES
  // =========================================================

  useEffect(() => {
    dispatch(
      fetchAllServicePages({
        page: 1,
        limit: 500,
      })
    );
  }, [dispatch]);

  // =========================================================
  // ACTIVE CITIES
  //
  // IMPORTANT: memoized so this array keeps a STABLE
  // reference across re-renders. Previously this was a
  // plain `.filter()` executed on every render, which
  // created a brand-new array (and therefore a brand-new
  // `findDefaultMainLinksCityId` identity, since it depends
  // on `activeCities`) every single render. That caused the
  // edit-mode "load service page" useEffect — which lists
  // `findDefaultMainLinksCityId` as a dependency — to re-run
  // on every render, including right after the admin picked
  // a city in the Main Links dropdown. That re-run reset
  // `mainLinksCityId` back to the saved/default value,
  // making the dropdown selection appear to not "stick".
  //
  // Memoizing on `cities` means this array (and everything
  // derived from it) only changes identity when the actual
  // cities data changes.
  // =========================================================

  const activeCities = useMemo(
    () =>
      Array.isArray(cities)
        ? cities.filter((city) => city?.isActive !== false)
        : [],
    [cities]
  );

  // =========================================================
  // FIND DEFAULT CITY (Bangalore, else first active city)
  // =========================================================

  const findDefaultMainLinksCityId = useCallback(() => {
    if (!activeCities.length) {
      return "";
    }

    const bangaloreCity = activeCities.find(
      (city) =>
        String(city?.cityName || city?.name || "")
          .trim()
          .toLowerCase() ===
        DEFAULT_MAIN_LINKS_CITY_NAME
    );

    return String(
      bangaloreCity?._id || activeCities[0]?._id || ""
    );
  }, [activeCities]);

  // =========================================================
  // LINKABLE SERVICE PAGES
  // =========================================================

  const linkablePages = (servicePages || []).filter(
    (page) =>
      page?.basicInfo?.slugUrl &&
      String(page._id) !== String(servicePageId)
  );

  // =========================================================
  // CITY NAME
  // =========================================================

  const getCityName = useCallback(
    (cityId) => {
      if (!cityId) {
        return "Selected City";
      }

      const city = activeCities.find(
        (item) =>
          String(item?._id) === String(cityId)
      );

      return (
        city?.cityName ||
        city?.name ||
        "Selected City"
      );
    },
    [activeCities]
  );

  // =========================================================
  // FIND CITY LINK
  //
  // THIS IS THE MOST IMPORTANT FUNCTION.
  //
  // It searches ONLY inside:
  //
  // package.cityLinks
  //
  // and matches the selected city.
  // =========================================================

  const getCityLinkForPackage = useCallback(
    (pkg, cityId) => {
      if (!pkg || !cityId) {
        return "";
      }

      const cityLinks = Array.isArray(
        pkg.cityLinks
      )
        ? pkg.cityLinks
        : [];

      const matchingCityLink =
        cityLinks.find(
          (link) =>
            String(link?.cityId || "") ===
            String(cityId)
        );

      return String(
        matchingCityLink?.linkedSlugUrl || ""
      ).trim();
    },
    []
  );

  // =========================================================
  // DRAFT KEY
  // =========================================================

  const getLinkDraftKey = (
    packageIndex,
    cityId
  ) => {
    return `${packageIndex}_${cityId}`;
  };

  // =========================================================
  // GET URL TO DISPLAY
  //
  // PRIORITY:
  //
  // 1. User's current unsaved input
  // 2. Saved city-specific URL
  // =========================================================

  const getMainLinkDraftValue = useCallback(
    (
      pkg,
      packageIndex,
      cityId
    ) => {
      if (!cityId) {
        return "";
      }

      const key = getLinkDraftKey(
        packageIndex,
        cityId
      );

      if (
        Object.prototype.hasOwnProperty.call(
          linkUrlSelections,
          key
        )
      ) {
        return linkUrlSelections[key];
      }

      return getCityLinkForPackage(
        pkg,
        cityId
      );
    },
    [
      linkUrlSelections,
      getCityLinkForPackage,
    ]
  );

  // =========================================================
  // URL INPUT CHANGE
  // =========================================================

  const handleMainLinkUrlChange = (
    packageIndex,
    cityId,
    value
  ) => {
    if (!cityId) {
      return;
    }

    const key = getLinkDraftKey(
      packageIndex,
      cityId
    );

    setLinkUrlSelections((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
    // =========================================================
  // SAVE CITY URL TO FORM STATE
  //
  // IMPORTANT:
  //
  // This does NOT save to MongoDB immediately.
  //
  // It saves into React formData.
  //
  // MongoDB is updated only when:
  //
  // "Update Service Page"
  //
  // is clicked.
  // =========================================================

  const handleMainLinkUrlUpdate = (
    packageIndex,
    cityId
  ) => {
    if (!cityId) {
      toast.error(
        "Please select a city first"
      );
      return;
    }

    const key = getLinkDraftKey(
      packageIndex,
      cityId
    );

    const draftValue =
      linkUrlSelections[key];

    const valueToSave =
      draftValue !== undefined
        ? String(draftValue).trim()
        : "";

    if (!valueToSave) {
      toast.error(
        "Please enter a subservice URL"
      );
      return;
    }

    setFormData((prev) => {
      const packages = [
        ...(prev.eventPackages?.packages || []),
      ];

      if (!packages[packageIndex]) {
        toast.error(
          "Service card not found"
        );

        return prev;
      }

      const currentPackage = {
        ...packages[packageIndex],
      };

      // ---------------------------------------------
      // ALWAYS preserve existing cityLinks
      // ---------------------------------------------

      const existingCityLinks =
        Array.isArray(
          currentPackage.cityLinks
        )
          ? [
              ...currentPackage.cityLinks,
            ]
          : [];

      // ---------------------------------------------
      // Find selected city
      // ---------------------------------------------

      const existingIndex =
        existingCityLinks.findIndex(
          (link) =>
            String(
              link?.cityId || ""
            ) === String(cityId)
        );

      // ---------------------------------------------
      // New city-specific link
      // ---------------------------------------------

      const updatedCityLink = {
        cityId: String(cityId),
        linkedSlugUrl: valueToSave,
      };

      // ---------------------------------------------
      // Update existing city
      // ---------------------------------------------

      if (existingIndex >= 0) {
        existingCityLinks[
          existingIndex
        ] = updatedCityLink;
      }

      // ---------------------------------------------
      // Add new city
      // ---------------------------------------------

      else {
        existingCityLinks.push(
          updatedCityLink
        );
      }

      packages[packageIndex] = {
        ...currentPackage,
        cityLinks:
          existingCityLinks,
      };

      return {
        ...prev,

        eventPackages: {
          ...prev.eventPackages,

          packages,
        },
      };
    });

    // Keep current input synchronized
    setLinkUrlSelections((prev) => ({
      ...prev,
      [key]: valueToSave,
    }));

    toast.success(
      `${getCityName(
        cityId
      )} URL updated. Click "Update Service Page" to save changes.`
    );
  };

  // =========================================================
  // LOAD SERVICE PAGE FOR EDITING
  // =========================================================

  useEffect(() => {
    if (
      !editMode ||
      !servicePageId
    ) {
      return;
    }

    // ---------------------------------------------
    // Fetch page first
    // ---------------------------------------------

    if (
      !currentServicePage ||
      String(currentServicePage._id) !==
        String(servicePageId)
    ) {
      dispatch(
        fetchServicePageById(
          servicePageId
        )
      );

      return;
    }

    // ---------------------------------------------
    // Normalize event packages
    // ---------------------------------------------

    const rawEventPackages =
      currentServicePage
        ?.eventPackages
        ?.packages ||
      currentServicePage
        ?.packages ||
      [];

    const normalizedEventPackages =
      rawEventPackages.map((pkg) => ({
        ...pkg,

        cityLinks:
          Array.isArray(
            pkg?.cityLinks
          )
            ? pkg.cityLinks
                .filter(
                  (cityLink) =>
                    cityLink?.cityId
                )
                .map(
                  (cityLink) => ({
                    cityId:
                      String(
                        cityLink.cityId
                      ),

                    linkedSlugUrl:
                      String(
                        cityLink.linkedSlugUrl ||
                          ""
                      ).trim(),
                  })
                )
            : [],

        linkedSlugUrl:
          pkg?.linkedSlugUrl || "",
      }));

    // ---------------------------------------------
    // Load complete form
    // ---------------------------------------------

    setFormData({
      basicInfo: {
        pageTitle:
          currentServicePage
            ?.basicInfo
            ?.pageTitle || "",

        slugUrl:
          currentServicePage
            ?.basicInfo
            ?.slugUrl || "",

        h1Description:
          currentServicePage
            ?.basicInfo
            ?.h1Description || "",

        location:
          currentServicePage
            ?.basicInfo
            ?.location || "",

        status:
          currentServicePage
            ?.basicInfo
            ?.status ||
          "Published",

        bannerImage:
          currentServicePage
            ?.basicInfo
            ?.bannerImage || "",

        bannerImageFile: null,
      },

      content: {
        mainHeading:
          currentServicePage
            ?.content
            ?.mainHeading || "",

        mainTitle:
          currentServicePage
            ?.content
            ?.mainTitle || "",

        mainDescription:
          currentServicePage
            ?.content
            ?.mainDescription || "",

        subDescription:
          currentServicePage
            ?.content
            ?.subDescription || "",

        sections:
          currentServicePage
            ?.content
            ?.sections || [],
      },

      seo:
        currentServicePage?.seo || {
          metaTitle: "",
          metaDescription: "",
          focusedKeyword: "",
        },

      internalLinks:
        currentServicePage
          ?.internalLinks || {
          blockName: "",
          urls: [],
          linkBlocks: [],
        },

      services: (
        currentServicePage
          ?.services || []
      )
        .map((service) =>
          typeof service ===
          "string"
            ? service
            : service?._id
        )
        .filter(Boolean),

      // ---------------------------------------------
      // Keep existing mainLinks
      // ---------------------------------------------

      mainLinks:
        Array.isArray(
          currentServicePage
            ?.mainLinks
        )
          ? currentServicePage
              .mainLinks
          : [],

      // ---------------------------------------------
      // Vendors
      // ---------------------------------------------

      mainVendors: (
        currentServicePage
          ?.otherVendors || []
      ).map((section) => ({
        title:
          section?.title || "",

        selectedService:
          section?.selectedService ||
          "",

        searchQuery:
          section?.searchQuery || "",

        isMain:
          section?.isMain || false,

        vendors: Array.isArray(
          section?.vendors
        )
          ? section.vendors.map(
              (vendor) => ({
                studioName:
                  vendor?.studioName ||
                  "",

                studioDescription:
                  vendor?.studioDescription ||
                  "",

                eventLocation:
                  vendor?.eventLocation ||
                  "",

                rating:
                  vendor?.rating || "",

                pricing:
                  vendor?.pricing || "",

                area:
                  vendor?.area || "",

                vendorSlug:
                  vendor?.vendorSlug ||
                  "",

                services:
                  Array.isArray(
                    vendor?.services
                  )
                    ? vendor.services
                    : [],

                portfolioImages:
                  vendor?.portfolioImages ||
                  [],

                selected:
                  vendor?.selected ||
                  false,

                isPremium:
                  vendor?.isPremium ||
                  false,

                registeredVendor:
                  vendor?.registeredVendor ||
                  "",
              })
            )
          : [],
      })),

      reviews:
        currentServicePage
          ?.reviews || [],

      faqs:
        currentServicePage
          ?.faqs || [],

      ratingSchema:
        currentServicePage
          ?.ratingSchema || {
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
        currentServicePage
          ?.pricingPackages || {
          sectionTitle: "",
          description: "",
          packages: [],
        },

      // ---------------------------------------------
      // IMPORTANT:
      // Load cityLinks exactly as saved.
      // ---------------------------------------------

      eventPackages: {
        sectionTitle:
          currentServicePage
            ?.eventPackages
            ?.sectionTitle || "",

        description:
          currentServicePage
            ?.eventPackages
            ?.description || "",

        packages:
          normalizedEventPackages,
      },
    });

    // =====================================================
    // RESTORE SELECTED MAIN LINKS CITY
    //
    // Prefer whatever the page already has saved. If it has
    // nothing saved yet (a page that's never used Main Links
    // before), default to Bangalore (or the first active
    // city) so the tab isn't empty/odd on first open — the
    // admin can still change it freely.
    // =====================================================

    const savedMainLinkCityId =
      currentServicePage
        ?.mainLinks?.[0]
        ?.cityId || "";

    const resolvedMainLinksCityId =
      savedMainLinkCityId ||
      findDefaultMainLinksCityId();

    setMainLinksCityId(
      String(resolvedMainLinksCityId)
    );

    // =====================================================
    // CLEAR ONLY TEMPORARY DRAFTS
    //
    // Saved URLs are NOT cleared from formData.
    // =====================================================

    setLinkUrlSelections({});
  }, [
    editMode,
    servicePageId,
    currentServicePage,
    dispatch,
    findDefaultMainLinksCityId,
  ]);

  // =========================================================
  // DEFAULT MAIN LINKS CITY — "ADD NEW" MODE
  //
  // The edit-mode effect above only runs when editMode is
  // true. For a brand-new page, this defaults Main Links to
  // Bangalore (or the first active city) once cities finish
  // loading, so the tab isn't empty on first open. Only
  // fires if nothing is selected yet — never overrides a
  // manual admin choice.
  // =========================================================

  useEffect(() => {
    if (editMode) {
      return;
    }

    if (citiesLoading) {
      return;
    }

    if (mainLinksCityId) {
      return;
    }

    const defaultCityId =
      findDefaultMainLinksCityId();

    if (defaultCityId) {
      setMainLinksCityId(defaultCityId);
    }
  }, [
    editMode,
    citiesLoading,
    mainLinksCityId,
    findDefaultMainLinksCityId,
  ]);

    // =========================================================
  // SUCCESS / ERROR
  // =========================================================

  useEffect(() => {
    if (error) {
      toast.error(error);

      dispatch(
        clearServicePagesError()
      );

      justSubmittedRef.current =
        false;
    }

    if (success && message) {
      toast.success(message);

      dispatch(
        clearServicePagesSuccess()
      );

      if (
        onClose &&
        justSubmittedRef.current
      ) {
        justSubmittedRef.current =
          false;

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
  // GENERIC INPUT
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

  const handleContentUpdate =
    useCallback(
      (contentData) => {
        setFormData((prev) => {
          if (
            JSON.stringify(
              prev.content
            ) ===
            JSON.stringify(
              contentData
            )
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

  const handleSeoUpdate =
    useCallback(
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

          internalLinks:
            internalLinksData,
        }));
      },
      []
    );

  // =========================================================
  // SERVICES
  // =========================================================

  const handleServicesUpdate =
    useCallback(
      (servicesData) => {
        setFormData((prev) => ({
          ...prev,
          services: servicesData,
        }));
      },
      []
    );

  // =========================================================
  // CITY CHANGE
  //
  // IMPORTANT:
  //
  // We do NOT delete any saved city URL.
  //
  // We only clear temporary drafts.
  //
  // When the new city is selected,
  // getMainLinkDraftValue() reads its saved URL.
  // =========================================================

  const handleMainLinksCityChange = (
    cityId
  ) => {
    setMainLinksCityId(
      String(cityId || "")
    );

    // Temporary inputs are cleared.
    // Saved URLs remain in formData.
    setLinkUrlSelections({});
  };

  // =========================================================
  // MAIN LINKS COMPATIBILITY
  // =========================================================

  const updateMainLink = (
    linkIndex,
    field,
    value
  ) => {
    setFormData((prev) => {
      const links = [
        ...(prev.mainLinks || []),
      ];

      links[linkIndex] = {
        ...links[linkIndex],
        [field]: value,
      };

      return {
        ...prev,
        mainLinks: links,
      };
    });
  };

  // =========================================================
  // MAIN VENDORS
  // =========================================================

  const handleMainVendorsUpdate =
    useCallback(
      (mainVendorsData) => {
        setFormData((prev) => ({
          ...prev,
          mainVendors:
            mainVendorsData,
        }));
      },
      []
    );

  // =========================================================
  // SERVICE CARDS SECTION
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

  // =========================================================
  // ADD SERVICE CARD
  // =========================================================

  const addEventPackageCard = () => {
    setFormData((prev) => ({
      ...prev,

      eventPackages: {
        ...prev.eventPackages,

        packages: [
          ...(prev.eventPackages
            ?.packages || []),

          {
            category: "CORPORATE",
            icon: "",
            title: "",
            description: "",
            eventsCount:
              "195+ Events",
            durationRange:
              "30-90 Days",
            startingPrice:
              "From 2.5L",
            includedServices: "",
            rating: 4.9,
            reviewCount: 230,

            // IMPORTANT
            cityLinks: [],

            // OLD DATA COMPATIBILITY
            linkedSlugUrl: "",
          },
        ],
      },
    }));
  };

  // =========================================================
  // UPDATE SERVICE CARD
  // =========================================================

  const updateEventPackageCard = (
    index,
    field,
    value
  ) => {
    setFormData((prev) => {
      const packages = [
        ...(prev.eventPackages
          ?.packages || []),
      ];

      packages[index] = {
        ...packages[index],
        [field]: value,
      };

      return {
        ...prev,

        eventPackages: {
          ...prev.eventPackages,
          packages,
        },
      };
    });
  };

  // =========================================================
  // REMOVE SERVICE CARD
  // =========================================================

  const removeEventPackageCard = (
    index
  ) => {
    setFormData((prev) => ({
      ...prev,

      eventPackages: {
        ...prev.eventPackages,

        packages: (
          prev.eventPackages
            ?.packages || []
        ).filter(
          (_, i) => i !== index
        ),
      },
    }));

    // Remove temporary drafts belonging
    // to deleted package.
    setLinkUrlSelections(
      (prev) => {
        const next = {};

        Object.entries(prev).forEach(
          ([key, value]) => {
            const [
              packageIndex,
            ] = key.split("_");

            if (
              Number(packageIndex) !==
              index
            ) {
              next[key] = value;
            }
          }
        );

        return next;
      }
    );
  };

  // =========================================================
  // BANNER IMAGE
  // =========================================================

  const handleBannerImageUpload =
    async (e) => {
      const file =
        e.target.files?.[0];

      if (!file) {
        return;
      }

      if (
        !VALID_IMAGE_TYPES.includes(
          file.type
        )
      ) {
        toast.error(
          "Please upload a valid image file (JPEG, PNG, GIF, WEBP)"
        );

        return;
      }

      if (
        file.size >
        MAX_IMAGE_SIZE
      ) {
        toast.error(
          "Image size should be less than 5MB"
        );

        return;
      }

      try {
        const previewUrl =
          URL.createObjectURL(
            file
          );

        setFormData((prev) => ({
          ...prev,

          basicInfo: {
            ...prev.basicInfo,

            bannerImage:
              previewUrl,

            bannerImageFile:
              file,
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
    if (
      !formData.basicInfo.pageTitle.trim()
    ) {
      toast.error(
        "Page title is required"
      );

      return;
    }

    justSubmittedRef.current =
      true;

    const formDataToSend =
      new FormData();

    // =======================================================
    // LOCATION
    // =======================================================

    const normalizedLocation =
      formData.basicInfo.location &&
      String(
        formData.basicInfo.location
      ).trim()
        ? formData.basicInfo.location
        : null;

    // =======================================================
    // VENDORS
    // =======================================================

    const otherVendorsWithoutFiles =
      formData.mainVendors.map(
        (section) => ({
          title:
            section.title || "",

          selectedService:
            section.selectedService ||
            "",

          searchQuery:
            section.searchQuery ||
            "",

          isMain:
            section.isMain ||
            false,

          vendors:
            Array.isArray(
              section.vendors
            )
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
                          (
                            img.startsWith(
                              "http"
                            ) ||
                            img.startsWith(
                              "data:"
                            )
                          )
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
                        vendor.rating ||
                        "",

                      pricing:
                        vendor.pricing ||
                        "",

                      area:
                        vendor.area ||
                        "",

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
    // SERVICE CARDS
    //
    // IMPORTANT:
    //
    // Every cityLinks entry is preserved.
    // =======================================================

    const packagesWithArrays =
      (
        formData.eventPackages
          ?.packages || []
      ).map((pkg) => {
        const existingCityLinks =
          Array.isArray(
            pkg?.cityLinks
          )
            ? pkg.cityLinks
                .filter(
                  (cityLink) =>
                    cityLink?.cityId
                )
                .map(
                  (cityLink) => ({
                    cityId:
                      String(
                        cityLink.cityId
                      ),

                    linkedSlugUrl:
                      String(
                        cityLink.linkedSlugUrl ||
                          ""
                      ).trim(),
                  })
                )
            : [];

        return {
          ...pkg,

          includedServices:
            Array.isArray(
              pkg.includedServices
            )
              ? pkg.includedServices
              : String(
                  pkg.includedServices ||
                    ""
                )
                  .split(",")
                  .map((item) =>
                    item.trim()
                  )
                  .filter(Boolean),

          // ---------------------------------------------
          // PRESERVE CITY LINKS
          // ---------------------------------------------

          cityLinks:
            existingCityLinks,

          // ---------------------------------------------
          // BACKWARD COMPATIBILITY
          // ---------------------------------------------

          linkedSlugUrl:
            pkg?.linkedSlugUrl || "",
        };
      });
          // =======================================================
    // CONTENT SECTIONS
    // =======================================================

    const normalizedSections =
      (
        formData.content
          ?.sections || []
      ).map(
        ({
          tempKey,
          _id,
          ...rest
        }) => {
          const isValidObjectId =
            typeof _id ===
              "string" &&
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
    // MAIN LINKS
    //
    // Compatibility only.
    //
    // Real city-wise URLs are inside:
    //
    // eventPackages.packages[].cityLinks[]
    // =======================================================

    const normalizedMainLinks =
      mainLinksCityId
        ? [
            {
              cityId:
                String(
                  mainLinksCityId
                ),
            },
          ]
        : [];

    // =======================================================
    // FINAL DATA
    // =======================================================

    const dataToSend = {
      basicInfo: {
        pageTitle:
          formData.basicInfo
            ?.pageTitle?.trim() ||
          "",

        slugUrl:
          formData.basicInfo
            ?.slugUrl?.trim() ||
          "",

        h1Description:
          formData.basicInfo
            ?.h1Description
            ?.trim() ||
          "",

        status:
          formData.basicInfo
            ?.status ||
          "Published",

        location:
          normalizedLocation,

        bannerImage:
          formData.basicInfo
            ?.bannerImageFile
            ? ""
            : formData.basicInfo
                ?.bannerImage ||
              "",
      },

      content: {
        mainHeading:
          formData.content
            ?.mainHeading || "",

        mainTitle:
          formData.content
            ?.mainTitle || "",

        mainDescription:
          formData.content
            ?.mainDescription || "",

        subDescription:
          formData.content
            ?.subDescription || "",

        sections:
          normalizedSections,
      },

      seo:
        formData.seo,

      internalLinks:
        formData.internalLinks,

      services:
        formData.services,

      mainLinks:
        normalizedMainLinks,

      otherVendors:
        otherVendorsWithoutFiles,

      reviews:
        formData.reviews,

      faqs:
        formData.faqs,

      ratingSchema:
        formData.ratingSchema,

      pricingPackages:
        formData.pricingPackages,

      // =====================================================
      // SERVICE CARDS
      // =====================================================

      eventPackages: {
        sectionTitle:
          formData.eventPackages
            ?.sectionTitle || "",

        description:
          formData.eventPackages
            ?.description || "",

        packages:
          packagesWithArrays,
      },
    };

    // =======================================================
    // DEBUG
    // =======================================================

    console.log(
      "========================================"
    );

    console.log(
      "SERVICE PAGE DATA BEING SENT"
    );

    console.log(
      JSON.stringify(
        dataToSend,
        null,
        2
      )
    );

    console.log(
      "========================================"
    );

    console.log(
      "CITY-WISE LINKS"
    );

    packagesWithArrays.forEach(
      (pkg) => {
        console.log(
          pkg.title,
          pkg.cityLinks
        );
      }
    );

    console.log(
      "========================================"
    );

    // =======================================================
    // APPEND JSON
    // =======================================================

    formDataToSend.append(
      "data",
      JSON.stringify(
        dataToSend
      )
    );

    // =======================================================
    // BANNER
    // =======================================================

    if (
      formData.basicInfo
        ?.bannerImageFile
    ) {
      formDataToSend.append(
        "bannerImage",
        formData.basicInfo
          .bannerImageFile
      );
    }

    // =======================================================
    // PORTFOLIO FILES
    // =======================================================

    formData.mainVendors.forEach(
      (
        section,
        sectionIndex
      ) => {
        if (
          section?.vendors &&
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
                vendor?.portfolioImages &&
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
  // SELECTED PAGE CITY
  // =========================================================

  const selectedCity =
    activeCities.find(
      (city) =>
        String(city?._id) ===
        String(
          formData.basicInfo
            ?.location || ""
        )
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
      className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4 sm:p-6"
      onClick={handleCancel}
    >
      <div
        className="bg-white shadow-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden"
        onClick={(e) =>
          e.stopPropagation()
        }
      >
        {/* ================================================== */}
        {/* HEADER */}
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
                    selectedCity?.name ||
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
        {/* FORM */}
        {/* ================================================== */}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">

          {/* ================================================= */}
          {/* BASIC INFO */}
          {/* ================================================= */}

          {activeTab === "Basic Info" && (
            <div className="space-y-6">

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
          {/* PAGE SETTINGS */}
          {/* ================================================= */}

          {activeTab === "Page Settings" && (
            <div className="space-y-6">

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
                        selectedCity?.name ||
                        "selected city"
                      }`}
                </div>
              </div>

              {/* BANNER */}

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
                      className="w-full px-4 py-2.5 border border-black text-sm"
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
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* SLUG */}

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
                  className="w-full px-4 py-2.5 border border-black text-sm"
                  disabled={
                    isSubmitting
                  }
                />
              </div>

              {/* STATUS */}

              <div>
                <label className="block text-sm font-medium text-black mb-2">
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
                  className="w-full sm:w-96 px-4 py-2 border border-black text-sm bg-white"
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
          {/* MAIN LINKS */}
          {/* ================================================= */}

          {activeTab === "Main Links" && (
            <div className="space-y-6">

              {/* CITY SELECTOR */}

              <div className="border border-gray-300 rounded-xl p-4 sm:p-5 bg-gray-50">

                <h3 className="text-base font-semibold text-black">
                  City-wise Subservice Links
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  Select a city and add a
                  different subservice URL
                  for each Service Card.
                </p>

                <div className="w-full sm:w-96 mt-4">

                  <label className="block text-sm font-medium text-black mb-2">
                    Select City
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  {citiesLoading ? (
                    <div className="w-full px-3 py-2 border border-black bg-white text-sm">
                      Loading cities...
                    </div>
                  ) : (
                    <select
                      value={
                        mainLinksCityId ||
                        ""
                      }
                      onChange={(e) =>
                        handleMainLinksCityChange(
                          e.target.value
                        )
                      }
                      className="w-full px-3 py-2.5 border border-black text-sm bg-white"
                      disabled={
                        isSubmitting
                      }
                    >
                      <option value="">
                        — Select city —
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
                </div>

                {mainLinksCityId && (
                  <div className="mt-3 text-xs text-purple-700">
                    ✓ Editing links for{" "}
                    <strong>
                      {getCityName(
                        mainLinksCityId
                      )}
                    </strong>
                  </div>
                )}
              </div>

              {/* NO CITY */}

              {!mainLinksCityId ? (
                <div className="border border-dashed border-gray-400 rounded-xl p-8 text-center">
                  <p className="text-sm font-medium text-gray-700">
                    Select a city to manage
                    Service Card URLs.
                  </p>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-xl overflow-hidden">

                  {/* HEADER */}

                  <div className="hidden md:grid grid-cols-[1fr_1.5fr_120px] gap-4 px-4 py-3 bg-gray-100 border-b border-gray-300">

                    <div className="text-xs font-semibold text-gray-700 uppercase">
                      Service Card
                    </div>

                    <div className="text-xs font-semibold text-gray-700 uppercase">
                      Subservice URL
                    </div>

                    <div className="text-xs font-semibold text-gray-700 uppercase text-center">
                      Action
                    </div>

                  </div>

                  {/* ROWS */}

                  {formData.eventPackages
                    ?.packages?.length ===
                  0 ? (
                    <div className="p-8 text-center text-sm text-gray-500">
                      No Service Cards
                      created yet.
                    </div>
                  ) : (
                    formData.eventPackages.packages.map(
                      (
                        pkg,
                        packageIndex
                      ) => {

                        const draftUrl =
                          getMainLinkDraftValue(
                            pkg,
                            packageIndex,
                            mainLinksCityId
                          );

                        return (
                          <div
                            key={`${pkg?._id || "new"}-${packageIndex}`}
                            className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr_120px] gap-3 md:gap-4 px-4 py-4 border-b border-gray-200 last:border-b-0 items-center"
                          >

                            {/* CARD */}

                            <div>

                              <div className="md:hidden text-xs font-semibold text-gray-500 uppercase mb-1">
                                Service Card
                              </div>

                              <div className="text-sm font-medium text-black">
                                {pkg.title ||
                                  "Untitled Service Card"}
                              </div>

                              {pkg.category && (
                                <span className="inline-flex mt-1 text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                                  {pkg.category}
                                </span>
                              )}

                            </div>

                            {/* URL */}

                            <div>

                              <div className="md:hidden text-xs font-semibold text-gray-500 uppercase mb-1">
                                Subservice URL
                              </div>

                              <input
                                type="text"
                                list={`main-link-pages-${mainLinksCityId}-${packageIndex}`}
                                placeholder="/product-launch-bangalore"
                                value={
                                  draftUrl
                                }
                                onChange={(e) =>
                                  handleMainLinkUrlChange(
                                    packageIndex,
                                    mainLinksCityId,
                                    e.target.value
                                  )
                                }
                                className="w-full px-3 py-2 border border-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                disabled={
                                  isSubmitting
                                }
                              />

                              <datalist
                                id={`main-link-pages-${mainLinksCityId}-${packageIndex}`}
                              >
                                {linkablePages.map(
                                  (
                                    page
                                  ) => (
                                    <option
                                      key={
                                        page._id
                                      }
                                      value={
                                        page
                                          .basicInfo
                                          .slugUrl
                                      }
                                    >
                                      {page
                                        .basicInfo
                                        .pageTitle ||
                                        page
                                          .basicInfo
                                          .slugUrl}
                                    </option>
                                  )
                                )}
                              </datalist>

                              {/* SAVED URL */}

                              {getCityLinkForPackage(
                                pkg,
                                mainLinksCityId
                              ) && (
                                <div className="text-[11px] text-green-600 mt-1 break-all">
                                  ✓ Saved:{" "}
                                  {getCityLinkForPackage(
                                    pkg,
                                    mainLinksCityId
                                  )}
                                </div>
                              )}

                            </div>

                            {/* UPDATE */}

                            <div className="flex md:justify-center">

                              <button
                                type="button"
                                onClick={() =>
                                  handleMainLinkUrlUpdate(
                                    packageIndex,
                                    mainLinksCityId
                                  )
                                }
                                className="w-full md:w-auto px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800"
                                disabled={
                                  isSubmitting
                                }
                              >
                                Update
                              </button>

                            </div>

                          </div>
                        );
                      }
                    )
                  )}

                </div>
              )}

              {/* INFO */}

              {mainLinksCityId &&
                formData.eventPackages
                  ?.packages?.length >
                  0 && (
                  <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">

                    <p className="text-sm font-medium text-blue-800">
                      City-wise links
                    </p>

                    <p className="text-xs text-blue-700 mt-1 leading-5">
                      URLs are stored
                      independently for each
                      city. Selecting another
                      city will show that city's
                      saved URL.
                    </p>

                  </div>
                )}

            </div>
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
          {/* PRICING */}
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
          {/* SERVICE CARDS */}
          {/* ================================================= */}

          {activeTab ===
            "Service Cards" && (
            <div className="space-y-6">

              {/* SECTION */}

              <div className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4">

                <h3 className="text-lg font-semibold text-black">
                  Service Cards Section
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
                    className="w-full px-4 py-2 border border-black text-sm"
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
                    className="w-full px-4 py-2 border border-black text-sm resize-none"
                    disabled={
                      isSubmitting
                    }
                  />
                </div>

              </div>

              {/* HEADER */}

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">

                <div>
                  <h3 className="text-lg font-semibold text-black">
                    Service Cards
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    These cards automatically
                    appear in Main Links.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={
                    addEventPackageCard
                  }
                  className="px-4 py-2 bg-black text-white text-sm rounded"
                  disabled={
                    isSubmitting
                  }
                >
                  + Add Card
                </button>

              </div>

              {/* EMPTY */}

              {formData.eventPackages
                ?.packages?.length ===
                0 && (
                <p className="text-sm text-gray-500">
                  No cards added yet.
                </p>
              )}

              {/* CARDS */}

              {formData.eventPackages
                ?.packages?.map(
                  (pkg, index) => (
                    <div
                      key={`${pkg?._id || "new"}-${index}`}
                      className="border border-gray-300 rounded-xl p-4 sm:p-5 space-y-4 relative"
                    >

                      {/* REMOVE */}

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

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pr-16">

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Category Badge
                          </label>

                          <input
                            type="text"
                            placeholder="CORPORATE"
                            value={
                              pkg.category ||
                              ""
                            }
                            onChange={(e) =>
                              updateEventPackageCard(
                                index,
                                "category",
                                e.target.value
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
                            placeholder="Product Launch Events"
                            value={
                              pkg.title ||
                              ""
                            }
                            onChange={(e) =>
                              updateEventPackageCard(
                                index,
                                "title",
                                e.target.value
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
                              e.target.value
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
                              e.target.value
                            )
                          }
                          className="w-full border border-black p-2 text-sm"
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
                              e.target.value
                            )
                          }
                          className="w-full border border-black p-2 text-sm"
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
                              e.target.value
                            )
                          }
                          className="w-full border border-black p-2 text-sm"
                          disabled={
                            isSubmitting
                          }
                        />

                      </div>

                      {/* INCLUDED SERVICES */}

                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Included Services
                        </label>

                        <input
                          type="text"
                          placeholder="Photography, Decoration, Catering"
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
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border border-black text-sm"
                          disabled={
                            isSubmitting
                          }
                        />
                      </div>

                      {/* RATING */}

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
                                e.target.value ===
                                  ""
                                  ? ""
                                  : parseFloat(
                                      e.target.value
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
                                  e.target.value,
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

                      {/* ================================================= */}
                      {/* CITY LINKS PREVIEW */}
                      {/* ================================================= */}

                      <div className="border-t border-gray-200 pt-3">

                        <div className="text-xs font-medium text-gray-600">
                          City-specific links
                        </div>

                        <div className="text-xs text-gray-500 mt-1">
                          Configure URLs from
                          the Main Links tab.
                        </div>

                        {Array.isArray(
                          pkg.cityLinks
                        ) &&
                          pkg.cityLinks
                            .length >
                            0 && (
                            <div className="mt-3 space-y-2">

                              {pkg.cityLinks.map(
                                (
                                  cityLink,
                                  cityLinkIndex
                                ) => (
                                  <div
                                    key={
                                      cityLinkIndex
                                    }
                                    className="text-xs bg-gray-100 border border-gray-200 rounded px-3 py-2"
                                  >
                                    <strong>
                                      {getCityName(
                                        cityLink.cityId
                                      )}
                                    </strong>

                                    <span className="mx-2">
                                      →
                                    </span>

                                    <span>
                                      {
                                        cityLink.linkedSlugUrl
                                      }
                                    </span>
                                  </div>
                                )
                              )}

                            </div>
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
              onUpdate={(faqsData) => {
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

        </div>

        {/* ================================================== */}
        {/* FOOTER */}
        {/* ================================================== */}

        <div className="border-t px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-end gap-3">

          <button
            type="button"
            onClick={
              handleCancel
            }
            disabled={
              isSubmitting
            }
            className="px-6 py-2.5 border border-black font-medium text-black hover:bg-gray-50 text-sm disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={
              handleSubmit
            }
            disabled={
              isSubmitting
            }
            className="px-6 py-2.5 bg-gray-900 text-white font-medium hover:bg-gray-800 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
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