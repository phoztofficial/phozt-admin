import React from 'react';

const RatingSchema = ({ ratingSchemaData = {}, onUpdate, disabled, defaultType = 'Service' }) => {
  const schema = {
    enabled: ratingSchemaData.enabled !== false,
    schemaType: ratingSchemaData.schemaType || defaultType,
    itemName: ratingSchemaData.itemName || '',
    description: ratingSchemaData.description || '',
    ratingValue: ratingSchemaData.ratingValue ?? '',
    reviewCount: ratingSchemaData.reviewCount ?? '',
    bestRating: ratingSchemaData.bestRating ?? 5,
    worstRating: ratingSchemaData.worstRating ?? 1,
  };

  const updateField = (field, value) => {
    onUpdate({
      ...schema,
      [field]: value,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black">Rating Schema</h3>
        <p className="text-sm text-gray-500">
          Optional manual schema values. If rating value or review count is empty, the website will use visible reviews.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm text-black">
        <input
          type="checkbox"
          checked={schema.enabled}
          onChange={(e) => updateField('enabled', e.target.checked)}
          disabled={disabled}
        />
        Enable rating schema
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-black mb-2">Schema Type</label>
          <select
            value={schema.schemaType}
            onChange={(e) => updateField('schemaType', e.target.value)}
            className="w-full px-4 py-2.5 border border-black text-sm bg-white"
            disabled={disabled}
          >
            <option value="Service">Service</option>
            <option value="LocalBusiness">Local Business</option>
            <option value="Organization">Organization</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Item Name</label>
          <input
            type="text"
            value={schema.itemName}
            onChange={(e) => updateField('itemName', e.target.value)}
            className="w-full px-4 py-2.5 border border-black text-sm"
            disabled={disabled}
            placeholder="Defaults to page title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Rating Value</label>
          <input
            type="number"
            min="1"
            max="5"
            step="0.1"
            value={schema.ratingValue}
            onChange={(e) => updateField('ratingValue', e.target.value)}
            className="w-full px-4 py-2.5 border border-black text-sm"
            disabled={disabled}
            placeholder="Auto from reviews if empty"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Review Count</label>
          <input
            type="number"
            min="0"
            value={schema.reviewCount}
            onChange={(e) => updateField('reviewCount', e.target.value)}
            className="w-full px-4 py-2.5 border border-black text-sm"
            disabled={disabled}
            placeholder="Auto from reviews if empty"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Best Rating</label>
          <input
            type="number"
            min="1"
            max="5"
            value={schema.bestRating}
            onChange={(e) => updateField('bestRating', e.target.value)}
            className="w-full px-4 py-2.5 border border-black text-sm"
            disabled={disabled}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Worst Rating</label>
          <input
            type="number"
            min="1"
            max="5"
            value={schema.worstRating}
            onChange={(e) => updateField('worstRating', e.target.value)}
            className="w-full px-4 py-2.5 border border-black text-sm"
            disabled={disabled}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-black mb-2">Description</label>
        <textarea
          value={schema.description}
          onChange={(e) => updateField('description', e.target.value)}
          rows={4}
          className="w-full px-4 py-2.5 border border-black text-sm resize-none"
          disabled={disabled}
          placeholder="Defaults to meta description or H1 description"
        />
      </div>
    </div>
  );
};

export default RatingSchema;
