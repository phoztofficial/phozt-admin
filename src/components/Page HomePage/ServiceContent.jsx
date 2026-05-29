import React, { useState, useEffect } from 'react';

const ServiceContent = ({ contentData, onUpdate, disabled = false }) => {
    const [mainHeading, setMainHeading] = useState(contentData.mainHeading || '');
    const [mainTitle, setMainTitle] = useState(contentData.mainTitle || '');
    const [mainDescription, setMainDescription] = useState(contentData.mainDescription || '');
    const [subDescription, setSubDescription] = useState(contentData.subDescription || '');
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

            {/* Sections */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-black">
                        Content Sections
                    </label>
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

export default ServiceContent;