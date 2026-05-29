// import React, { useState, useEffect } from 'react';

// const Content = ({ contentData, onUpdate, disabled = false }) => {
//   const [mainContent, setMainContent] = useState(contentData.mainContent || '');
//   const [h2Headings, setH2Headings] = useState(contentData.h2Headings || []);
//   const [h3Headings, setH3Headings] = useState(contentData.h3Headings || []);

//   useEffect(() => {
//     onUpdate({
//       mainContent,
//       h2Headings,
//       h3Headings,
//     });
//   }, [mainContent, h2Headings, h3Headings, onUpdate]);

//   const handleMainContentChange = (e) => {
//     setMainContent(e.target.value);
//   };

//   const addH2Heading = () => {
//     setH2Headings([...h2Headings, { heading: '', _id: Date.now().toString() }]);
//   };

//   // MODIFIED: Add H3 with only subheading1 initially
//   const addH3Heading = () => {
//     setH3Headings([
//       ...h3Headings,
//       {
//         subheading1: '',
//         subheading2: '',
//         _id: Date.now().toString(),
//         showSecondField: false, // New flag to track if second field should be shown
//       },
//     ]);
//   };

//   // NEW: Function to add second field for a specific H3
//   const addSecondFieldForH3 = (id) => {
//     setH3Headings(
//       h3Headings.map((h) =>
//         h._id === id ? { ...h, showSecondField: true } : h
//       )
//     );
//   };

//   const updateH2Heading = (id, field, value) => {
//     setH2Headings(
//       h2Headings.map((h) => (h._id === id ? { ...h, [field]: value } : h))
//     );
//   };

//   const updateH3Heading = (id, field, value) => {
//     setH3Headings(
//       h3Headings.map((h) => (h._id === id ? { ...h, [field]: value } : h))
//     );
//   };

//   const removeH2Heading = (id) => {
//     if (h2Headings.length > 1) {
//       setH2Headings(h2Headings.filter((h) => h._id !== id));
//     }
//   };

//   const removeH3Heading = (id) => {
//     if (h3Headings.length > 1) {
//       setH3Headings(h3Headings.filter((h) => h._id !== id));
//     }
//   };

//   return (
//     <div className="space-y-6">
//       {/* Main Content Section */}
//       <div>
//         <label className="block text-sm font-medium text-black mb-2">
//           Main Content
//         </label>
//         <textarea
//           value={mainContent}
//           onChange={handleMainContentChange}
//           rows={8}
//           className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none disabled:opacity-50"
//           disabled={disabled}
//         />
//         <div className="text-right text-xs text-black mt-1">
//           {mainContent.length}/10000
//         </div>
//       </div>

//       {/* H2 Headings Section */}
//       <div>
//         <div className="flex items-center justify-between mb-3">
//           <label className="block text-sm font-medium text-black">
//             H2 Headings
//           </label>
//           <span className="text-xs text-gray-500">
//             Add H2 sections for better structure
//           </span>
//         </div>

//         <div className="space-y-4">
//           {h2Headings.map((heading, index) => (
//             <div key={heading._id} className="space-y-3">
//               <div className="flex gap-2 items-start">
//                 <input
//                   type="text"
//                   value={heading.heading}
//                   onChange={(e) =>
//                     updateH2Heading(heading._id, 'heading', e.target.value)
//                   }
//                   placeholder={`H2 Heading ${index + 1}`}
//                   className="flex-1 px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
//                   disabled={disabled}
//                 />
//                 {h2Headings.length > 1 && (
//                   <button
//                     onClick={() => removeH2Heading(heading._id)}
//                     disabled={disabled}
//                     className="px-3 py-2.5 text-red-500 hover:text-red-700 disabled:opacity-50"
//                   >
//                     <svg
//                       className="w-5 h-5"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M6 18L18 6M6 6l12 12"
//                       />
//                     </svg>
//                   </button>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>

//         <button
//           onClick={addH2Heading}
//           disabled={disabled}
//           className="mt-3 text-sm text-black border border-black font-medium flex items-center gap-1 px-3 py-1.5 disabled:opacity-50"
//         >
//           <span className="text-lg">+</span> Add Another H2
//         </button>
//       </div>

//       {/* MODIFIED: H3 Headings Section - Only shows one field initially */}
//       <div>
//         <div className="flex items-center justify-between mb-3">
//           <label className="block text-sm font-medium text-black">
//             H3 Headings
//           </label>
//           <span className="text-xs text-gray-500">Add H3 subheadings</span>
//         </div>

//         <div className="space-y-4">
//           {h3Headings.map((heading, index) => (
//             <div key={heading._id} className="space-y-3">
//               <div className="flex gap-2 items-start">
//                 <div className="flex-1 space-y-2">
//                   {/* First field - always shown */}
//                   <input
//                     type="text"
//                     value={heading.subheading1}
//                     onChange={(e) =>
//                       updateH3Heading(
//                         heading._id,
//                         'subheading1',
//                         e.target.value
//                       )
//                     }
//                     placeholder={`H3 Subheading ${index + 1}`}
//                     className="w-full px-4 py-2.5 border border-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
//                     disabled={disabled}
//                   />

//                   {/* Second field - only shown if showSecondField is true */}
//                   {heading.showSecondField && (
//                     <input
//                       type="text"
//                       value={heading.subheading2}
//                       onChange={(e) =>
//                         updateH3Heading(
//                           heading._id,
//                           'subheading2',
//                           e.target.value
//                         )
//                       }
//                       placeholder={`Additional details for H3 ${index + 1}`}
//                       className="w-full px-4 py-2.5 border border-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
//                       disabled={disabled}
//                     />
//                   )}
//                 </div>
//                 {h3Headings.length > 1 && (
//                   <button
//                     onClick={() => removeH3Heading(heading._id)}
//                     disabled={disabled}
//                     className="px-3 py-2.5 text-red-500 hover:text-red-700 disabled:opacity-50"
//                   >
//                     <svg
//                       className="w-5 h-5"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M6 18L18 6M6 6l12 12"
//                       />
//                     </svg>
//                   </button>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>

//         <button
//           onClick={addH3Heading}
//           disabled={disabled}
//           className="mt-3 text-sm text-black border border-black font-medium flex items-center gap-1 px-3 py-1.5 disabled:opacity-50"
//         >
//           <span className="text-lg">+</span> Add Another H3
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Content;

// import React, { useState, useEffect } from 'react';

// const Content = ({ contentData = {}, onUpdate, disabled = false }) => {
//   const [mainHeading, setMainHeading] = useState(contentData.mainHeading || '');
//   const [mainTitle, setMainTitle] = useState(contentData.mainTitle || '');
//   const [mainDescription, setMainDescription] = useState(
//     contentData.mainDescription || ''
//   );
//   const [subDescription, setSubDescription] = useState(
//     contentData.subDescription || ''
//   );
//   const [sections, setSections] = useState(contentData.sections || []);

//   // Sync updates to parent
//   useEffect(() => {
//     onUpdate({
//       mainHeading,
//       mainTitle,
//       mainDescription,
//       subDescription,
//       sections,
//     });
//   }, [
//     mainHeading,
//     mainTitle,
//     mainDescription,
//     subDescription,
//     sections,
//     onUpdate,
//   ]);

//   /* Section handlers */
//   const addSection = () => {
//     setSections([
//       ...sections,
//       { _id: Date.now().toString(), heading: '', paragraph: '', points: [''] },
//     ]);
//   };

//   const updateSection = (id, field, value) => {
//     setSections(
//       sections.map((s) => (s._id === id ? { ...s, [field]: value } : s))
//     );
//   };

//   const removeSection = (id) =>
//     setSections(sections.filter((s) => s._id !== id));

//   /* Points handlers */
//   const addPoint = (sectionId) => {
//     setSections(
//       sections.map((s) =>
//         s._id === sectionId ? { ...s, points: [...s.points, ''] } : s
//       )
//     );
//   };

//   const updatePoint = (sectionId, index, value) => {
//     setSections(
//       sections.map((s) =>
//         s._id === sectionId
//           ? { ...s, points: s.points.map((p, i) => (i === index ? value : p)) }
//           : s
//       )
//     );
//   };

//   const removePoint = (sectionId, index) => {
//     setSections(
//       sections.map((s) =>
//         s._id === sectionId
//           ? { ...s, points: s.points.filter((_, i) => i !== index) }
//           : s
//       )
//     );
//   };

//   return (
//     <div className="space-y-10">
//       {/* MAIN CONTENT */}
//       <div className="bg-gray-50 p-6 rounded-lg shadow-sm space-y-4">
//         <h2 className="text-xl font-bold">Main Content</h2>

//         <div className="space-y-3">
//           <label className="font-medium">Main Heading (H1)</label>
//           <input
//             value={mainHeading}
//             onChange={(e) => setMainHeading(e.target.value)}
//             placeholder="Main Heading"
//             className={input}
//             disabled={disabled}
//           />
//         </div>

//         <div className="space-y-3">
//           <label className="font-medium">Main Title (Subtitle)</label>
//           <input
//             value={mainTitle}
//             onChange={(e) => setMainTitle(e.target.value)}
//             placeholder="Main Title"
//             className={input}
//             disabled={disabled}
//           />
//         </div>

//         <div className="space-y-3">
//           <label className="font-medium">Main Description</label>
//           <textarea
//             value={mainDescription}
//             onChange={(e) => setMainDescription(e.target.value)}
//             placeholder="Main Description"
//             rows={5}
//             className={textarea}
//             disabled={disabled}
//           />
//         </div>

//         <div className="space-y-3">
//           <label className="font-medium">Sub Description</label>
//           <textarea
//             value={subDescription}
//             onChange={(e) => setSubDescription(e.target.value)}
//             placeholder="Sub Description (shown below main description)"
//             rows={3}
//             className={textarea}
//             disabled={disabled}
//           />
//         </div>
//       </div>

//       {/* SECTIONS */}
//       <div className="space-y-6">
//         <div className="flex justify-between items-center">
//           <h3 className="text-lg font-semibold">Content Sections</h3>
//           <button
//             onClick={addSection}
//             disabled={disabled}
//             className={btnOutline}
//           >
//             + Add Section
//           </button>
//         </div>

//         {sections.map((section, sIndex) => (
//           <div
//             key={section._id}
//             className="border border-gray-300 rounded-lg p-4 space-y-4"
//           >
//             <div className="flex justify-between items-center">
//               <h4 className="font-medium">Section {sIndex + 1}</h4>
//               <button
//                 onClick={() => removeSection(section._id)}
//                 className="text-red-500 text-sm"
//                 disabled={disabled}
//               >
//                 Remove
//               </button>
//             </div>

//             <div className="space-y-2">
//               <label className="font-medium">Section Heading</label>
//               <input
//                 value={section.heading}
//                 onChange={(e) =>
//                   updateSection(section._id, 'heading', e.target.value)
//                 }
//                 placeholder="Section Heading"
//                 className={input}
//                 disabled={disabled}
//               />
//             </div>

//             <div className="space-y-2">
//               <label className="font-medium">Section Paragraph</label>
//               <textarea
//                 value={section.paragraph}
//                 onChange={(e) =>
//                   updateSection(section._id, 'paragraph', e.target.value)
//                 }
//                 placeholder="Section Paragraph"
//                 rows={3}
//                 className={textarea}
//                 disabled={disabled}
//               />
//             </div>

//             {/* Points */}
//             <div className="space-y-2">
//               <label className="font-medium">Points</label>
//               {section.points.map((point, pIndex) => (
//                 <div key={pIndex} className="flex gap-2 items-center">
//                   <input
//                     value={point}
//                     onChange={(e) =>
//                       updatePoint(section._id, pIndex, e.target.value)
//                     }
//                     placeholder={`Point ${pIndex + 1}`}
//                     className="input flex-1"
//                     disabled={disabled}
//                   />
//                   {section.points.length > 1 && (
//                     <button
//                       onClick={() => removePoint(section._id, pIndex)}
//                       className="text-red-500"
//                     >
//                       ✕
//                     </button>
//                   )}
//                 </div>
//               ))}
//               <button
//                 onClick={() => addPoint(section._id)}
//                 className="text-sm text-black border px-3 py-1"
//                 disabled={disabled}
//               >
//                 + Add Point
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// /* Tailwind helpers */
// const input =
//   'w-full px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500';
// const textarea =
//   'w-full px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none';
// const btnOutline =
//   'border border-black px-3 py-1 text-sm font-medium rounded-md';

// export default Content;

// import React, { useState, useEffect } from 'react';

// const Content = ({ contentData = {}, onSave, disabled = false }) => {
//   const [mainHeading, setMainHeading] = useState('');
//   const [mainTitle, setMainTitle] = useState('');
//   const [mainDescription, setMainDescription] = useState('');
//   const [subDescription, setSubDescription] = useState('');
//   const [sections, setSections] = useState([]);

//   /* ===============================
//      Sync incoming edit data (EDIT MODE)
//   ================================ */
//   useEffect(() => {
//     console.log('Loaded contentData into form:', contentData);

//     setMainHeading(contentData.mainHeading || '');
//     setMainTitle(contentData.mainTitle || '');
//     setMainDescription(contentData.mainDescription || '');
//     setSubDescription(contentData.subDescription || '');
//     setSections(contentData.sections || []);
//   }, [contentData]);

//   /* ===============================
//      Section handlers
//   ================================ */
//   const addSection = () => {
//     setSections((prev) => [
//       ...prev,
//       {
//         _id: Date.now().toString(),
//         heading: '',
//         paragraph: '',
//         points: [''],
//       },
//     ]);
//   };

//   const updateSection = (id, field, value) => {
//     setSections((prev) =>
//       prev.map((s) => (s._id === id ? { ...s, [field]: value } : s))
//     );
//   };

//   const removeSection = (id) => {
//     setSections((prev) => prev.filter((s) => s._id !== id));
//   };

//   /* ===============================
//      Points handlers
//   ================================ */
//   const addPoint = (sectionId) => {
//     setSections((prev) =>
//       prev.map((s) =>
//         s._id === sectionId ? { ...s, points: [...s.points, ''] } : s
//       )
//     );
//   };

//   const updatePoint = (sectionId, index, value) => {
//     setSections((prev) =>
//       prev.map((s) =>
//         s._id === sectionId
//           ? {
//               ...s,
//               points: s.points.map((p, i) => (i === index ? value : p)),
//             }
//           : s
//       )
//     );
//   };

//   const removePoint = (sectionId, index) => {
//     setSections((prev) =>
//       prev.map((s) =>
//         s._id === sectionId
//           ? { ...s, points: s.points.filter((_, i) => i !== index) }
//           : s
//       )
//     );
//   };

//   /* ===============================
//      SAVE HANDLER (ONLY PLACE DATA GOES UP)
//   ================================ */
//   const handleSave = () => {
//     const payload = {
//       mainHeading,
//       mainTitle,
//       mainDescription,
//       subDescription,
//       sections,
//     };

//     console.log('Submitting content payload:', payload);
//     onSave(payload); // ✅ FIXED
//   };

//   return (
//     <div className="space-y-10">
//       {/* MAIN CONTENT */}
//       <div className="bg-gray-50 p-6 rounded-lg shadow-sm space-y-4">
//         <h2 className="text-xl font-bold">Main Content</h2>

//         <div className="space-y-2">
//           <label>Main Heading (H1)</label>
//           <input
//             value={mainHeading}
//             onChange={(e) => setMainHeading(e.target.value)}
//             className={input}
//             disabled={disabled}
//           />
//         </div>

//         <div className="space-y-2">
//           <label>Main Title</label>
//           <input
//             value={mainTitle}
//             onChange={(e) => setMainTitle(e.target.value)}
//             className={input}
//             disabled={disabled}
//           />
//         </div>

//         <div className="space-y-2">
//           <label>Main Description</label>
//           <textarea
//             value={mainDescription}
//             onChange={(e) => setMainDescription(e.target.value)}
//             rows={4}
//             className={textarea}
//             disabled={disabled}
//           />
//         </div>

//         <div className="space-y-2">
//           <label>Sub Description</label>
//           <textarea
//             value={subDescription}
//             onChange={(e) => setSubDescription(e.target.value)}
//             rows={3}
//             className={textarea}
//             disabled={disabled}
//           />
//         </div>
//       </div>

//       {/* SECTIONS */}
//       <div className="space-y-6">
//         <div className="flex justify-between items-center">
//           <h3 className="text-lg font-semibold">Content Sections</h3>
//           <button
//             onClick={addSection}
//             className={btnOutline}
//             disabled={disabled}
//           >
//             + Add Section
//           </button>
//         </div>

//         {sections.map((section, index) => (
//           <div
//             key={section._id}
//             className="border border-gray-300 rounded-lg p-4 space-y-4"
//           >
//             <div className="flex justify-between">
//               <h4>Section {index + 1}</h4>
//               <button
//                 onClick={() => removeSection(section._id)}
//                 className="text-red-500 text-sm"
//               >
//                 Remove
//               </button>
//             </div>

//             <input
//               value={section.heading}
//               onChange={(e) =>
//                 updateSection(section._id, 'heading', e.target.value)
//               }
//               placeholder="Section Heading"
//               className={input}
//             />

//             <textarea
//               value={section.paragraph}
//               onChange={(e) =>
//                 updateSection(section._id, 'paragraph', e.target.value)
//               }
//               placeholder="Section Paragraph"
//               rows={3}
//               className={textarea}
//             />

//             <div className="space-y-2">
//               <label>Points</label>

//               {section.points.map((point, pIndex) => (
//                 <div key={pIndex} className="flex gap-2">
//                   <input
//                     value={point}
//                     onChange={(e) =>
//                       updatePoint(section._id, pIndex, e.target.value)
//                     }
//                     className={`${input} flex-1`}
//                   />
//                   {section.points.length > 1 && (
//                     <button
//                       onClick={() => removePoint(section._id, pIndex)}
//                       className="text-red-500"
//                     >
//                       ✕
//                     </button>
//                   )}
//                 </div>
//               ))}

//               <button
//                 onClick={() => addPoint(section._id)}
//                 className="text-sm border px-3 py-1"
//               >
//                 + Add Point
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* SAVE BUTTON */}
//       <div className="flex justify-end">
//         <button
//           onClick={handleSave}
//           className="bg-black text-white px-6 py-2 rounded-md"
//           disabled={disabled}
//         >
//           Save Content
//         </button>
//       </div>
//     </div>
//   );
// };

// /* Tailwind helpers */
// const input =
//   'w-full px-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-purple-500';
// const textarea =
//   'w-full px-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-purple-500 resize-none';
// const btnOutline = 'border border-black px-3 py-1 text-sm rounded-md';

// export default Content;import React, { useState, useEffect } from 'react';
import React, { useState, useEffect } from 'react';

const Content = ({ contentData, onUpdate, disabled = false }) => {
  const [mainHeading, setMainHeading] = useState(contentData.mainHeading || '');
  const [mainTitle, setMainTitle] = useState(contentData.mainTitle || '');
  const [mainDescription, setMainDescription] = useState(
    contentData.mainDescription || ''
  );
  const [subDescription, setSubDescription] = useState(
    contentData.subDescription || ''
  );
  const [sections, setSections] = useState(contentData.sections || []);

  // Update parent whenever any field changes
  useEffect(() => {
    onUpdate({
      mainHeading,
      mainTitle,
      mainDescription,
      subDescription,
      sections,
    });
  }, [
    mainHeading,
    mainTitle,
    mainDescription,
    subDescription,
    sections,
    onUpdate,
  ]);

  const handleMainHeadingChange = (e) => {
    setMainHeading(e.target.value);
  };

  const handleMainTitleChange = (e) => {
    setMainTitle(e.target.value);
  };

  const handleMainDescriptionChange = (e) => {
    setMainDescription(e.target.value);
  };

  const handleSubDescriptionChange = (e) => {
    setSubDescription(e.target.value);
  };

  const addSection = () => {
    setSections([
      ...sections,
      {
        heading: '',
        paragraph: '',
        points: [],
        _id: Date.now().toString(),
      },
    ]);
  };

  const updateSection = (id, field, value) => {
    setSections(
      sections.map((section) =>
        section._id === id ? { ...section, [field]: value } : section
      )
    );
  };

  const removeSection = (id) => {
    if (sections.length > 0) {
      setSections(sections.filter((section) => section._id !== id));
    }
  };

  const addPointToSection = (sectionId) => {
    setSections(
      sections.map((section) =>
        section._id === sectionId
          ? { ...section, points: [...(section.points || []), ''] }
          : section
      )
    );
  };

  const updateSectionPoint = (sectionId, pointIndex, value) => {
    setSections(
      sections.map((section) => {
        if (section._id === sectionId) {
          const newPoints = [...(section.points || [])];
          newPoints[pointIndex] = value;
          return { ...section, points: newPoints };
        }
        return section;
      })
    );
  };

  const removeSectionPoint = (sectionId, pointIndex) => {
    setSections(
      sections.map((section) => {
        if (section._id === sectionId) {
          const newPoints = (section.points || []).filter(
            (_, index) => index !== pointIndex
          );
          return { ...section, points: newPoints };
        }
        return section;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Main Heading */}
      <div>
        <label className="block text-sm font-medium text-black mb-2">
          Main Heading
        </label>
        <input
          type="text"
          value={mainHeading}
          onChange={handleMainHeadingChange}
          placeholder="Enter main heading"
          className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
          disabled={disabled}
        />
        <div className="text-right text-xs text-gray-500 mt-1">
          {mainHeading.length}/200
        </div>
      </div>

      {/* Main Title */}
      <div>
        <label className="block text-sm font-medium text-black mb-2">
          Main Title
        </label>
        <input
          type="text"
          value={mainTitle}
          onChange={handleMainTitleChange}
          placeholder="Enter main title"
          className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
          disabled={disabled}
        />
        <div className="text-right text-xs text-gray-500 mt-1">
          {mainTitle.length}/200
        </div>
      </div>

      {/* Main Description */}
      <div>
        <label className="block text-sm font-medium text-black mb-2">
          Main Description
        </label>
        <textarea
          value={mainDescription}
          onChange={handleMainDescriptionChange}
          placeholder="Enter main description"
          rows={6}
          className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none disabled:opacity-50"
          disabled={disabled}
        />
        <div className="text-right text-xs text-gray-500 mt-1">
          {mainDescription.length}/1000
        </div>
      </div>

      {/* Sub Description */}
      {/* <div>
        <label className="block text-sm font-medium text-black mb-2">
          Sub Description
        </label>
        <textarea
          value={subDescription}
          onChange={handleSubDescriptionChange}
          placeholder="Enter sub description"
          rows={4}
          className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none disabled:opacity-50"
          disabled={disabled}
        />
        <div className="text-right text-xs text-gray-500 mt-1">
          {subDescription.length}/500
        </div>
      </div> */}

      {/* Sections */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-black">
            Content Sections
          </label>
          {/* <span className="text-xs text-gray-500">
            Add detailed content sections
          </span> */}
        </div>

        <div className="space-y-4">
          {sections.map((section, index) => (
            <div
              key={section._id}
              className="border border-gray-300 p-4 space-y-3"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Section {index + 1}
                </span>
                <button
                  onClick={() => removeSection(section._id)}
                  disabled={disabled}
                  className="text-red-500 hover:text-red-700 disabled:opacity-50"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Section Heading */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={section.heading}
                  onChange={(e) =>
                    updateSection(section._id, 'heading', e.target.value)
                  }
                  placeholder="Enter section heading"
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
                  disabled={disabled}
                />
              </div>

              {/* Section Paragraph */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Section Paragraph
                </label>
                <textarea
                  value={section.paragraph}
                  onChange={(e) =>
                    updateSection(section._id, 'paragraph', e.target.value)
                  }
                  placeholder="Enter section paragraph"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none disabled:opacity-50"
                  disabled={disabled}
                />
              </div>

              {/* Section Points */}
              {/* <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-gray-600">
                    Bullet Points
                  </label>
                  <button
                    onClick={() => addPointToSection(section._id)}
                    disabled={disabled}
                    className="text-xs text-purple-600 border border-purple-600 px-2 py-1 disabled:opacity-50 hover:bg-purple-50"
                  >
                    + Add Point
                  </button>
                </div>

                <div className="space-y-2">
                  {section.points &&
                    section.points.map((point, pointIndex) => (
                      <div key={pointIndex} className="flex gap-2">
                        <input
                          type="text"
                          value={point}
                          onChange={(e) =>
                            updateSectionPoint(
                              section._id,
                              pointIndex,
                              e.target.value
                            )
                          }
                          placeholder={`Point ${pointIndex + 1}`}
                          className="flex-1 px-3 py-1.5 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm disabled:opacity-50"
                          disabled={disabled}
                        />
                        <button
                          onClick={() =>
                            removeSectionPoint(section._id, pointIndex)
                          }
                          disabled={disabled}
                          className="text-red-500 hover:text-red-700 disabled:opacity-50"
                        >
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
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    ))}
                </div>
              </div> */}
            </div>
          ))}
        </div>

        <button
          onClick={addSection}
          disabled={disabled}
          className="mt-3 text-sm text-black border border-black font-medium flex items-center gap-1 px-3 py-1.5 disabled:opacity-50 hover:bg-gray-50"
        >
          <span className="text-lg">+</span> Add Another Section
        </button>
      </div>
    </div>
  );
};

export default Content;
