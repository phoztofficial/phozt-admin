// [ADMIN] src/components/Page HomePage/ServiceContent.jsx

import React from "react";
import RichTextEditor from "../RichTextEditor";

// =========================================================
// STABLE, GUARANTEED-UNIQUE SECTION KEY
//
// Previously this was `section.tempKey || section._id`, with new
// sections keyed by Date.now().toString(). Two problems caused
// edits in one section to silently apply to every section:
//
// 1. Date.now() can produce the SAME value for two sections added
//    in quick succession (same millisecond) — they'd end up with
//    identical tempKeys.
// 2. Any saved section loaded from the backend without an `_id`
//    (and without a tempKey) fell through to `undefined` — every
//    such section shared the same "undefined" key.
//
// Either case means updateSection()'s `getSectionKey(section) === key`
// check matches MULTIPLE sections at once, so editing one updates
// all of them that share the key. Once saved, that corrupted,
// duplicated content is exactly what the frontend then renders.
//
// Fix: never allow a shared/undefined key. Use crypto.randomUUID()
// for new sections (collision-proof, unlike Date.now()), and fall
// back to a section's array index only as a last resort — which is
// still guaranteed unique within a single render pass.
// =========================================================

const getSectionKey = (section, index) =>
  section.tempKey || section._id || `section-index-${index}`;

const generateTempKey = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const ServiceContent = ({
  contentData,
  onUpdate,
  disabled = false,
}) => {
  const {
    mainHeading = "",
    mainTitle = "",
    mainDescription = "",
    subDescription = "",
    sections = [],
  } = contentData;

  const updateField = (field, value) => {
    onUpdate({
      ...contentData,
      [field]: value,
    });
  };

  const addSection = () => {
    onUpdate({
      ...contentData,
      sections: [
        ...sections,
        {
          tempKey: generateTempKey(),
          heading: "",
          paragraph: "",
        },
      ],
    });
  };

  // =========================================================
  // updateSection / removeSection now operate on the SECTION'S
  // ARRAY INDEX rather than matching by key. Index is the one
  // thing that's always guaranteed unique within this render —
  // matching by a possibly-duplicated key was the root cause of
  // the bug. The section's own key is still used for React's
  // `key` prop below (so React can track identity across
  // reorders/additions), but state updates are now index-safe.
  // =========================================================

  const updateSectionAtIndex = (index, field, value) => {
    onUpdate({
      ...contentData,
      sections: sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      ),
    });
  };

  const removeSectionAtIndex = (index) => {
    onUpdate({
      ...contentData,
      sections: sections.filter((_, i) => i !== index),
    });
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
          onChange={(e) => updateField("mainHeading", e.target.value)}
          placeholder="Enter main heading"
          className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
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
          onChange={(e) => updateField("mainTitle", e.target.value)}
          placeholder="Enter main title"
          className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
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

        <RichTextEditor
          value={mainDescription}
          onChange={(value) => updateField("mainDescription", value)}
          disabled={disabled}
        />

        <div className="text-right text-xs text-gray-500 mt-1">
          {mainDescription.replace(/<[^>]*>/g, "").length}/1000
        </div>
      </div>

      {/* Sub Description */}
      <div>
        <label className="block text-sm font-medium text-black mb-2">
          Sub Description
        </label>

        <RichTextEditor
          value={subDescription}
          onChange={(value) => updateField("subDescription", value)}
          disabled={disabled}
        />
      </div>

      {/* Sections */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="block text-sm font-medium text-black">
            Content Sections
          </label>

          <button
            type="button"
            onClick={addSection}
            disabled={disabled}
            className="px-3 py-1 border border-black text-sm"
          >
            + Add Section
          </button>
        </div>

        {sections.length === 0 && (
          <p className="text-sm text-gray-500">
            No sections added yet. Click "+ Add Section" to add one — you
            can add as many as you like before submitting.
          </p>
        )}

        <div className="space-y-4">
          {sections.map((section, index) => {
            const key = getSectionKey(section, index);

            return (
              <div
                key={key}
                className="border border-gray-300 p-4 rounded"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-medium">Section {index + 1}</span>

                  <button
                    type="button"
                    onClick={() => removeSectionAtIndex(index)}
                    className="text-red-500"
                    disabled={disabled}
                  >
                    Remove
                  </button>
                </div>

                <div className="mb-3">
                  <label className="text-sm block mb-1">Heading</label>

                  <input
                    type="text"
                    value={section.heading}
                    onChange={(e) =>
                      updateSectionAtIndex(index, "heading", e.target.value)
                    }
                    className="w-full border border-gray-300 px-3 py-2"
                    disabled={disabled}
                  />
                </div>

                <div>
                  <label className="text-sm block mb-1">Paragraph</label>

                  <RichTextEditor
                    value={section.paragraph}
                    onChange={(value) =>
                      updateSectionAtIndex(index, "paragraph", value)
                    }
                    disabled={disabled}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ServiceContent;