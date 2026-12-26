
// [ADMIN]
// /Users/personal/Desktop/phozt--admin/phozt-admin/src/pages/Articles/AddArticle.jsx

import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import {
  apiCreateArticle,
  apiGetPublicActiveCities,
  apiGetPublicSubServices,
} from "../../service/api";
import { useNavigate } from "react-router-dom";

const AddArticle = () => {
  const navigate = useNavigate();

  /* =========================================================
     STATE
  ========================================================= */

  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(false);

  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(false);

  const [subServices, setSubServices] = useState([]);
  const [subServicesLoading, setSubServicesLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",

    // IMPORTANT:
    // Backend checks exactly "subservice"
    pageCategory: "subservice",

    // Required only for non-subservice articles
    city: "",

    pageVisibility: "",

    // Required when pageCategory === "subservice"
    subService: "",

    tags: "",

    featuredImages: [],

    articleContent: "",

    excerpt: "",

    status: "pending",
  });

  /* =========================================================
     FETCH ACTIVE CITIES
  ========================================================= */

  useEffect(() => {
    const fetchCities = async () => {
      try {
        setCitiesLoading(true);

        const response = await apiGetPublicActiveCities();

        const data =
          response?.data?.data ||
          response?.data ||
          [];

        setCities(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load cities:", error);
      } finally {
        setCitiesLoading(false);
      }
    };

    fetchCities();
  }, []);

  /* =========================================================
     FETCH SUB SERVICES
  ========================================================= */

  useEffect(() => {
    const fetchSubServices = async () => {
      try {
        setSubServicesLoading(true);

        const response = await apiGetPublicSubServices();

        /*
         * apiGetPublicSubServices() in your API file already
         * returns the array in some versions.
         *
         * This normalization supports both:
         *
         * 1. return response.data.data
         * 2. return response.data
         */

        const data =
          Array.isArray(response)
            ? response
            : response?.data?.data ||
              response?.data ||
              [];

        setSubServices(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        console.error(
          "Failed to load sub-services:",
          error
        );

        setSubServices([]);
      } finally {
        setSubServicesLoading(false);
      }
    };

    fetchSubServices();
  }, []);

  /* =========================================================
     HANDLE INPUT CHANGE
  ========================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================================
     HANDLE FILE CHANGE
  ========================================================= */

  const handleFileChange = (e) => {
    const files = Array.from(
      e.target.files || []
    );

    setFormData((prev) => ({
      ...prev,
      featuredImages: files,
    }));
  };

  /* =========================================================
     VALIDATION
  ========================================================= */

  const validateForm = () => {
    if (!formData.title.trim()) {
      alert("Please enter the article title.");
      return false;
    }

    if (!formData.pageCategory) {
      alert("Please select an article page category.");
      return false;
    }

    if (!formData.articleContent.trim()) {
      alert("Please enter article content.");
      return false;
    }

    /*
     * SUBSERVICE ARTICLE
     *
     * Backend requirement:
     *
     * if (pageCategory === "subservice") {
     *   if (!subService) {
     *      return error
     *   }
     * }
     */

    if (
      formData.pageCategory === "subservice" &&
      !formData.subService
    ) {
      alert(
        "Please select a Sub-Service / Package for this article."
      );

      return false;
    }

    /*
     * NON-SUBSERVICE ARTICLE
     *
     * Backend requires pageVisibility for these.
     */

    if (
      formData.pageCategory !== "subservice" &&
      !formData.pageVisibility.trim()
    ) {
      alert("Please enter page visibility.");
      return false;
    }

    return true;
  };

  /* =========================================================
     SUBMIT ARTICLE
  ========================================================= */

  const submitArticle = async (status) => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const payload = new FormData();

      /* -----------------------------------------------------
         BASIC FIELDS
      ----------------------------------------------------- */

      payload.append(
        "title",
        formData.title.trim()
      );

      payload.append(
        "pageCategory",
        formData.pageCategory
      );

      payload.append(
        "articleContent",
        formData.articleContent
      );

      payload.append(
        "excerpt",
        formData.excerpt || ""
      );

      payload.append(
        "status",
        status
      );

      /* -----------------------------------------------------
         SUBSERVICE
         IMPORTANT
      ----------------------------------------------------- */

      if (
        formData.pageCategory === "subservice"
      ) {
        payload.append(
          "subService",
          formData.subService
        );
      }

      /* -----------------------------------------------------
         CITY + PAGE VISIBILITY
         Only for non-subservice articles
      ----------------------------------------------------- */

      if (
        formData.pageCategory !== "subservice"
      ) {
        if (formData.city) {
          payload.append(
            "city",
            formData.city
          );
        }

        payload.append(
          "pageVisibility",
          formData.pageVisibility
        );
      }

      /* -----------------------------------------------------
         TAGS
      ----------------------------------------------------- */

      const tags = formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      tags.forEach((tag) => {
        payload.append("tags[]", tag);
      });

      /* -----------------------------------------------------
         FEATURED IMAGES
      ----------------------------------------------------- */

      formData.featuredImages.forEach(
        (file) => {
          payload.append(
            "featuredImages",
            file
          );
        }
      );

      /* -----------------------------------------------------
         DEBUG
      ----------------------------------------------------- */

      console.log(
        "========== ARTICLE SUBMISSION =========="
      );

      for (const [key, value] of payload.entries()) {
        if (value instanceof File) {
          console.log(
            key,
            ":",
            value.name
          );
        } else {
          console.log(
            key,
            ":",
            value
          );
        }
      }

      /* -----------------------------------------------------
         API CALL
      ----------------------------------------------------- */

      const response =
        await apiCreateArticle(payload);

      console.log(
        "Article created:",
        response
      );

      alert(
        response?.data?.message ||
          "Article created successfully"
      );

      navigate("/articles");
    } catch (error) {
      console.error(
        "Create article error:",
        error
      );

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create article";

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     PAGE
  ========================================================= */

  return (
    <div className="flex h-screen bg-gray-50">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />

      {/* =====================================================
          MAIN
      ===================================================== */}

      <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex flex-col">

        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="bg-white border-b border-black px-6 py-4">

          <div className="flex items-center border border-black px-2 w-full sm:w-[70%]">

            <Search
              size={18}
              className="mr-2"
            />

            <input
              type="text"
              placeholder="Search anything here..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
              className="py-2 text-sm w-full outline-none"
            />

          </div>

        </div>

        {/* ===================================================
            CONTENT
        =================================================== */}

        <div className="flex-1 p-6 overflow-auto">

          <div className="bg-white border border-black p-6">

            {/* ===============================================
                TITLE / ACTIONS
            =============================================== */}

            <div className="flex flex-wrap gap-3 justify-between items-center mb-6 border-b border-black pb-4">

              <div>
                <h2 className="text-xl font-semibold">
                  Add Article
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Create an article for a
                  Sub-Service / Package
                </p>
              </div>

              <div className="flex gap-3">

                {/* SAVE DRAFT */}

                <button
                  type="button"
                  onClick={() =>
                    submitArticle(
                      "pending"
                    )
                  }
                  disabled={loading}
                  className="px-6 py-2 border border-black bg-white hover:bg-gray-100 disabled:opacity-50"
                >
                  {loading
                    ? "Saving..."
                    : "Save Draft"}
                </button>

                {/* PUBLISH */}

                <button
                  type="button"
                  onClick={() =>
                    submitArticle(
                      "published"
                    )
                  }
                  disabled={loading}
                  className="px-6 py-2 border border-black bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  {loading
                    ? "Publishing..."
                    : "Publish"}
                </button>

              </div>

            </div>

            {/* ===============================================
                FORM
            =============================================== */}

            <div className="space-y-6">

              {/* =============================================
                  ARTICLE TITLE
              ============================================= */}

              <div>

                <label className="block text-sm font-semibold mb-2">
                  Article Title
                  <span className="text-red-500 ml-1">
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter article title"
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-black"
                />

              </div>

              {/* =============================================
                  PAGE CATEGORY
              ============================================= */}

              <div>

                <label className="block text-sm font-semibold mb-2">
                  Article Page Category
                </label>

                <select
                  name="pageCategory"
                  value={formData.pageCategory}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-black"
                >

                  <option value="subservice">
                    Sub-Service
                  </option>

                  <option value="service">
                    Service
                  </option>

                  <option value="home">
                    Home Page
                  </option>

                  <option value="local">
                    Local Page
                  </option>

                </select>

              </div>

              {/* =============================================
                  SUBSERVICE / PACKAGE
              ============================================= */}

              {formData.pageCategory ===
                "subservice" && (

                <div>

                  <label className="block text-sm font-semibold mb-2">

                    Sub-Service / Package

                    <span className="text-red-500 ml-1">
                      *
                    </span>

                  </label>

                  <select
                    name="subService"
                    value={
                      formData.subService
                    }
                    onChange={
                      handleChange
                    }
                    disabled={
                      subServicesLoading
                    }
                    className="w-full px-3 py-2 border border-gray-300 bg-white focus:outline-none focus:border-black"
                  >

                    <option value="">

                      {subServicesLoading
                        ? "Loading Sub-Services..."
                        : "Select Sub-Service / Package"}

                    </option>

                    {subServices.map(
                      (item) => {

                        const id =
                          item?._id ||
                          item?.id;

                        const title =
                          item?.title ||
                          item?.name ||
                          item?.subServiceName ||
                          "Untitled Sub-Service";

                        if (!id) {
                          return null;
                        }

                        return (
                          <option
                            key={id}
                            value={id}
                          >
                            {title}
                          </option>
                        );
                      }
                    )}

                  </select>

                  {/* NO SUB SERVICES */}

                  {!subServicesLoading &&
                    subServices.length ===
                      0 && (

                      <p className="text-sm text-red-500 mt-2">

                        No Sub-Services found.
                        Please create a Sub-Service
                        first from the Sub-Service
                        management section.

                      </p>
                    )}

                  {/* SELECTED PACKAGE */}

                  {formData.subService && (
                    <p className="text-xs text-gray-500 mt-2">
                      Selected Sub-Service ID:{" "}
                      {formData.subService}
                    </p>
                  )}

                </div>
              )}

              {/* =============================================
                  CITY
                  Only non-subservice
              ============================================= */}

              {formData.pageCategory !==
                "subservice" && (

                <div>

                  <label className="block text-sm font-semibold mb-2">
                    City
                  </label>

                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={citiesLoading}
                    className="w-full px-3 py-2 border border-gray-300 bg-white focus:outline-none focus:border-black"
                  >

                    <option value="">

                      {citiesLoading
                        ? "Loading cities..."
                        : "Select City"}

                    </option>

                    {cities.map(
                      (city) => {

                        const id =
                          city?._id ||
                          city?.id;

                        const name =
                          city?.cityName ||
                          city?.name ||
                          "Unnamed City";

                        if (!id) {
                          return null;
                        }

                        return (
                          <option
                            key={id}
                            value={id}
                          >
                            {name}
                          </option>
                        );
                      }
                    )}

                  </select>

                </div>
              )}

              {/* =============================================
                  PAGE VISIBILITY
                  Only non-subservice
              ============================================= */}

              {formData.pageCategory !==
                "subservice" && (

                <div>

                  <label className="block text-sm font-semibold mb-2">
                    Page Visibility
                  </label>

                  <input
                    type="text"
                    name="pageVisibility"
                    value={
                      formData.pageVisibility
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Photography Bengaluru"
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-black"
                  />

                </div>
              )}

              {/* =============================================
                  TAGS
              ============================================= */}

              <div>

                <label className="block text-sm font-semibold mb-2">
                  Tags
                </label>

                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="photography, wedding, packages"
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-black"
                />

                <p className="text-xs text-gray-500 mt-1">
                  Separate multiple tags with commas.
                </p>

              </div>

              {/* =============================================
                  FEATURED IMAGES
              ============================================= */}

              <div>

                <label className="block text-sm font-semibold mb-2">
                  Featured Images
                </label>

                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={
                    handleFileChange
                  }
                  className="w-full px-3 py-2 border border-gray-300"
                />

                {/* FILE LIST */}

                {formData.featuredImages
                  .length > 0 && (

                  <div className="mt-2">

                    <p className="text-sm font-medium">
                      Selected Images:
                    </p>

                    <ul className="text-sm text-gray-600 mt-1 space-y-1">

                      {formData.featuredImages.map(
                        (file, index) => (

                          <li
                            key={`${file.name}-${index}`}
                          >
                            {file.name}
                          </li>

                        )
                      )}

                    </ul>

                  </div>
                )}

              </div>

              {/* =============================================
                  ARTICLE CONTENT
              ============================================= */}

              <div>

                <label className="block text-sm font-semibold mb-2">

                  Article Content

                  <span className="text-red-500 ml-1">
                    *
                  </span>

                </label>

                <textarea
                  name="articleContent"
                  value={
                    formData.articleContent
                  }
                  onChange={
                    handleChange
                  }
                  rows={12}
                  placeholder="Write your article content here..."
                  className="w-full px-3 py-2 border border-gray-300 resize-y focus:outline-none focus:border-black"
                />

              </div>

              {/* =============================================
                  EXCERPT
              ============================================= */}

              <div>

                <label className="block text-sm font-semibold mb-2">
                  Excerpt
                </label>

                <textarea
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Short description of the article..."
                  className="w-full px-3 py-2 border border-gray-300 resize-y focus:outline-none focus:border-black"
                />

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default AddArticle;

