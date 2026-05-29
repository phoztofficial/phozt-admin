import React, { useState } from 'react';
import { toast } from 'react-toastify';

const emptyFaq = {
  question: '',
  answer: '',
  display: true,
  sortOrder: 0,
};

const Faqs = ({ faqsData = [], onUpdate, disabled }) => {
  const [formData, setFormData] = useState(emptyFaq);
  const [editingIndex, setEditingIndex] = useState(null);

  const resetForm = () => {
    setFormData(emptyFaq);
    setEditingIndex(null);
  };

  const handleSave = () => {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast.error('FAQ question and answer are required');
      return;
    }

    const faq = {
      question: formData.question.trim(),
      answer: formData.answer.trim(),
      display: formData.display,
      sortOrder: Number(formData.sortOrder) || 0,
    };

    const nextFaqs = [...faqsData];
    if (editingIndex === null) {
      nextFaqs.push({ ...faq, sortOrder: faq.sortOrder || nextFaqs.length });
      toast.success('FAQ added successfully');
    } else {
      nextFaqs[editingIndex] = faq;
      toast.success('FAQ updated successfully');
    }

    onUpdate(nextFaqs);
    resetForm();
  };

  const handleEdit = (index) => {
    setEditingIndex(index);
    setFormData({
      question: faqsData[index]?.question || '',
      answer: faqsData[index]?.answer || '',
      display: faqsData[index]?.display !== false,
      sortOrder: faqsData[index]?.sortOrder ?? index,
    });
  };

  const handleDelete = (index) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    onUpdate(faqsData.filter((_, itemIndex) => itemIndex !== index));
    resetForm();
    toast.success('FAQ deleted successfully');
  };

  const handleToggleDisplay = (index) => {
    const nextFaqs = faqsData.map((faq, itemIndex) =>
      itemIndex === index ? { ...faq, display: faq.display === false } : faq
    );
    onUpdate(nextFaqs);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black">FAQs</h3>
        <p className="text-sm text-gray-500">Add page-specific FAQs for the website and FAQ schema.</p>
      </div>

      <div className="border border-gray-200 p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-black mb-2">Question</label>
          <input
            type="text"
            value={formData.question}
            onChange={(e) => setFormData((prev) => ({ ...prev, question: e.target.value }))}
            className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            disabled={disabled}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Answer</label>
          <textarea
            value={formData.answer}
            onChange={(e) => setFormData((prev) => ({ ...prev, answer: e.target.value }))}
            rows={5}
            className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
            disabled={disabled}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-black">
            <input
              type="checkbox"
              checked={formData.display}
              onChange={(e) => setFormData((prev) => ({ ...prev, display: e.target.checked }))}
              disabled={disabled}
            />
            Display on website
          </label>

          <div className="flex items-center gap-2">
            <label className="text-sm text-black">Sort order</label>
            <input
              type="number"
              value={formData.sortOrder}
              onChange={(e) => setFormData((prev) => ({ ...prev, sortOrder: e.target.value }))}
              className="w-24 px-3 py-2 border border-black text-sm"
              disabled={disabled}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={disabled}
            className="px-5 py-2 bg-gray-900 text-white text-sm font-medium disabled:opacity-50"
          >
            {editingIndex === null ? 'Add FAQ' : 'Update FAQ'}
          </button>
          {editingIndex !== null && (
            <button
              type="button"
              onClick={resetForm}
              disabled={disabled}
              className="px-5 py-2 border border-black text-sm font-medium disabled:opacity-50"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {faqsData.length === 0 ? (
          <p className="text-sm text-gray-500">No FAQs added yet.</p>
        ) : (
          faqsData.map((faq, index) => (
            <div key={index} className="border border-gray-200 p-4 bg-gray-50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-black">{faq.question}</h4>
                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{faq.answer}</p>
                  <span className="text-xs text-gray-500 mt-2 inline-block">
                    Sort: {faq.sortOrder ?? index} | {faq.display === false ? 'Hidden' : 'Displayed'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleToggleDisplay(index)} disabled={disabled} className="px-3 py-1 border border-black text-xs">
                    {faq.display === false ? 'Show' : 'Hide'}
                  </button>
                  <button type="button" onClick={() => handleEdit(index)} disabled={disabled} className="px-3 py-1 border border-black text-xs">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(index)} disabled={disabled} className="px-3 py-1 bg-red-600 text-white text-xs">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Faqs;
