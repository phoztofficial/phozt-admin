// import React, { useState } from 'react';
// import {
//   Search,
//   Bold,
//   Italic,
//   Underline,
//   List,
//   ListOrdered,
//   Link,
//   Image,
// } from 'lucide-react';
// import Sidebar from '../../components/Sidebar';

// const AddArticle = () => {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [formData, setFormData] = useState({
//     articleTitle: '',
//     articlePageCategory: 'Home Page',
//     city: 'Bangalore',
//     pageVisibility: 'Photography Bangalore',
//     tags: '',
//     featuredImage: null,
//     articleContent: '',
//     excerpt: '',
//   });

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     setFormData((prev) => ({
//       ...prev,
//       featuredImage: file,
//     }));
//   };

//   const handleSaveDraft = () => {
//     console.log('Save Draft:', formData);
//   };

//   const handlePublish = () => {
//     console.log('Publish:', formData);
//   };

//   return (
//     <div className="flex h-screen bg-gray-50">
//       {/* Sidebar */}
//       <Sidebar />

//       {/* Main Content */}
//       <div className="flex-1 flex ml-64 flex-col">
//         {/* Header */}
//         <div className="bg-white border-b border-black px-6 py-4 flex justify-between items-start">
//           <div className="flex-1 flex flex-col gap-2">
//             <div className="flex justify-between items-center mt-2 w-full">
//               <div className="flex items-center border border-black px-2 w-[70%]">
//                 <Search size={18} className="text-black mr-2" />
//                 <input
//                   type="text"
//                   placeholder="Search anything here....."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="py-2 text-sm w-full outline-none"
//                 />
//               </div>

//               <div className="flex items-center gap-3 ml-4">
//                 <span className="text-gray-900 font-medium">Alex</span>
//                 <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold">
//                   A
//                 </div>
//               </div>
//             </div>
//             <h1 className="text-[32px] font-semibold text-black">Dashboard</h1>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="flex-1 p-6 overflow-auto">
//           <div className="bg-white shadow-sm border border-black p-6">
//             {/* Header */}
//             <div className="mb-6 pb-4 border-b border-black">
//               <h2 className="text-lg font-semibold text-black">
//                 Article Services category
//               </h2>
//               <p className="text-sm text-gray-500">
//                 You are creating articles for pages to get viewers
//               </p>
//             </div>

//             {/* Form */}
//             <div className="border border-black p-6">
//               <div className="flex justify-between items-center mb-6 pb-4 border-b border-black">
//                 <h3 className="text-xl font-semibold text-black">
//                   Add Article
//                 </h3>
//                 <div className="flex gap-3">
//                   <button
//                     onClick={handleSaveDraft}
//                     className="px-6 py-2 border border-black bg-white font-medium hover:bg-gray-50"
//                   >
//                     Save Draft
//                   </button>
//                   <button
//                     onClick={handlePublish}
//                     className="px-6 py-2 border border-black bg-[#E5E5E5] font-medium hover:bg-gray-50"
//                   >
//                     Publish
//                   </button>
//                 </div>
//               </div>

//               <div className="space-y-6">
//                 {/* Title */}
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">
//                     Article Title
//                   </label>
//                   <input
//                     type="text"
//                     name="articleTitle"
//                     value={formData.articleTitle}
//                     onChange={handleChange}
//                     placeholder="Article title"
//                     className="w-full px-3 py-2 border border-gray-300 text-sm focus:outline-none focus:border-black"
//                   />
//                 </div>

//                 {/* Dropdowns */}
//                 <div className="grid grid-cols-3 gap-4">
//                   <div>
//                     <label className="block text-sm font-semibold mb-2">
//                       Article Page Category
//                     </label>
//                     <select
//                       name="articlePageCategory"
//                       value={formData.articlePageCategory}
//                       onChange={handleChange}
//                       className="w-full px-3 py-2 border border-gray-300 text-sm focus:border-black"
//                     >
//                       <option>Home Page</option>
//                       <option>Service Page</option>
//                       <option>Local Page</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold mb-2">
//                       City
//                     </label>
//                     <select
//                       name="city"
//                       value={formData.city}
//                       onChange={handleChange}
//                       className="w-full px-3 py-2 border border-gray-300 text-sm focus:border-black"
//                     >
//                       <option>Bangalore</option>
//                       <option>Mumbai</option>
//                       <option>Delhi</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold mb-2">
//                       Page Visibility
//                     </label>
//                     <select
//                       name="pageVisibility"
//                       value={formData.pageVisibility}
//                       onChange={handleChange}
//                       className="w-full px-3 py-2 border border-gray-300 text-sm focus:border-black"
//                     >
//                       <option>Photography Bangalore</option>
//                       <option>Photography General</option>
//                     </select>
//                   </div>
//                 </div>

//                 {/* Tags */}
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">
//                     Tags
//                   </label>
//                   <input
//                     type="text"
//                     name="tags"
//                     value={formData.tags}
//                     onChange={handleChange}
//                     placeholder="Add tags (comma separated)"
//                     className="w-full px-3 py-2 border border-gray-300 text-sm focus:border-black"
//                   />
//                 </div>

//                 {/* Featured Image */}
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">
//                     Featured Image
//                   </label>
//                   <div className="flex items-center gap-3">
//                     <label
//                       htmlFor="fileInput"
//                       className="px-4 py-2 border border-black cursor-pointer hover:bg-gray-50"
//                     >
//                       Choose File
//                     </label>
//                     <span className="text-sm text-gray-500">
//                       {formData.featuredImage
//                         ? formData.featuredImage.name
//                         : 'No file chosen'}
//                     </span>
//                   </div>
//                   <input
//                     id="fileInput"
//                     type="file"
//                     className="hidden"
//                     onChange={handleFileChange}
//                   />
//                 </div>

//                 {/* Content */}
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">
//                     Article Content
//                   </label>

//                   <div className="flex gap-2 p-2 border bg-gray-50 mb-2">
//                     <Bold size={16} />
//                     <Italic size={16} />
//                     <Underline size={16} />
//                     <List size={16} />
//                     <ListOrdered size={16} />
//                     <Link size={16} />
//                     <Image size={16} />
//                   </div>

//                   <textarea
//                     name="articleContent"
//                     value={formData.articleContent}
//                     onChange={handleChange}
//                     rows="8"
//                     placeholder="Write your content here..."
//                     className="w-full px-3 py-2 border border-gray-300 resize-none focus:border-black"
//                   />
//                 </div>

//                 {/* Excerpt */}
//                 <div>
//                   <label className="block text-sm font-semibold mb-2">
//                     Excerpt
//                   </label>
//                   <textarea
//                     name="excerpt"
//                     value={formData.excerpt}
//                     onChange={handleChange}
//                     rows="5"
//                     className="w-full px-3 py-2 border border-gray-300 resize-none focus:border-black"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AddArticle;
import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { apiCreateArticle, apiGetPublicActiveCities } from '../../service/api';
import { useNavigate } from 'react-router-dom';

const AddArticle = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    pageCategory: 'service',
    city: '',
    pageVisibility: '',
    tags: '',
    featuredImages: [],
    articleContent: '',
    excerpt: '',
  });

  /* =========================
     FETCH ACTIVE CITIES
  ========================== */
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setCitiesLoading(true);
        const res = await apiGetPublicActiveCities();
        setCities(res.data.data || []);
      } catch (err) {
        console.error('Failed to load cities', err);
      } finally {
        setCitiesLoading(false);
      }
    };

    fetchCities();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      featuredImages: Array.from(e.target.files),
    }));
  };

  const submitArticle = async (status) => {
    try {
      setLoading(true);

      const payload = new FormData();
      payload.append('title', formData.title);
      payload.append('pageCategory', formData.pageCategory);
      payload.append('city', formData.city); // city ID
      payload.append('pageVisibility', formData.pageVisibility);
      payload.append('articleContent', formData.articleContent);
      payload.append('excerpt', formData.excerpt);
      payload.append('status', status);

      formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((tag) => payload.append('tags[]', tag));

      formData.featuredImages.forEach((file) =>
        payload.append('featuredImages', file),
      );

      const res = await apiCreateArticle(payload);
      alert(res.data.message);
      navigate('/articles');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to create article');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 ml-64 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-black px-6 py-4">
          <div className="flex items-center border border-black px-2 w-[70%]">
            <Search size={18} className="mr-2" />
            <input
              placeholder="Search anything here..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="py-2 text-sm w-full outline-none"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="bg-white border border-black p-6">
            <div className="flex justify-between mb-6 border-b border-black pb-4">
              <h3 className="text-xl font-semibold">Add Article</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => submitArticle('pending')}
                  disabled={loading}
                  className="px-6 py-2 border border-black"
                >
                  Save Draft
                </button>
                <button
                  onClick={() => submitArticle('published')}
                  disabled={loading}
                  className="px-6 py-2 border border-black bg-gray-200"
                >
                  Publish
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {/* TITLE */}
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Article title"
                className="w-full px-3 py-2 border"
              />

              {/* PAGE CATEGORY | CITY | VISIBILITY */}
              <div className="grid grid-cols-3 gap-4">
                <select
                  name="pageCategory"
                  value={formData.pageCategory}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border"
                >
                  <option value="home">Home Page</option>
                  <option value="service">Service Page</option>
                </select>

                {/*  CITY DROPDOWN */}
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border"
                  disabled={citiesLoading}
                >
                  <option value="">
                    {citiesLoading ? 'Loading cities...' : 'Select City'}
                  </option>
                  {cities.map((city) => (
                    <option key={city._id} value={city._id}>
                      {city.cityName}
                    </option>
                  ))}
                </select>

                <input
                  name="pageVisibility"
                  value={formData.pageVisibility}
                  onChange={handleChange}
                  placeholder="Photography Bengaluru"
                  className="w-full px-3 py-2 border"
                />
              </div>

              <input
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="Tags (comma separated)"
                className="w-full px-3 py-2 border"
              />

              <input type="file" multiple onChange={handleFileChange} />

              <textarea
                name="articleContent"
                value={formData.articleContent}
                onChange={handleChange}
                rows="8"
                className="w-full px-3 py-2 border"
              />

              <textarea
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows="4"
                className="w-full px-3 py-2 border"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddArticle;
