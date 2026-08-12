// [ADMIN] src/components/Page HomePage/ServiceContent.jsx

import React from "react";
import RichTextEditor from "../RichTextEditor";

// Every section needs ONE stable key to update/remove by, whether it's
// an existing saved section (_id) or a freshly-added one (tempKey).
// Using this helper everywhere (instead of `section._id` in some places
// and `section.tempKey || section._id` in others) is what makes multi-
// section add/edit/remove actually work.
const getSectionKey = (section) => section.tempKey || section._id;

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
          tempKey: Date.now().toString(),
          heading: "",
          paragraph: "",
        },
      ],
    });
  };

  const updateSection = (key, field, value) => {
    onUpdate({
      ...contentData,
      sections: sections.map((section) =>
        getSectionKey(section) === key
          ? { ...section, [field]: value }
          : section
      ),
    });
  };

  const removeSection = (key) => {
    onUpdate({
      ...contentData,
      sections: sections.filter((section) => getSectionKey(section) !== key),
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
            const key = getSectionKey(section);

            return (
              <div
                key={key}
                className="border border-gray-300 p-4 rounded"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-medium">Section {index + 1}</span>

                  <button
                    type="button"
                    onClick={() => removeSection(key)}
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
                      updateSection(key, "heading", e.target.value)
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
                      updateSection(key, "paragraph", value)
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