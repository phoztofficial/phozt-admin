import React from 'react';

const emptyPackage = () => ({
  title: '',
  subtitle: 'Inclusive of GST',
  priceRange: '',
  buttonText: 'BOOK NOW',
  rows: [
    { label: 'Styles', values: ['', ''] },
    { label: 'Price', values: ['', ''] },
    { label: 'Duration', values: ['', ''] },
    { label: 'Deliverables', values: ['', ''] },
  ],
});

const ServicePricingPackages = ({ pricingPackagesData, onUpdate, disabled = false }) => {
  const data = pricingPackagesData || { sectionTitle: '', description: '', packages: [] };
  const packages = Array.isArray(data.packages) ? data.packages : [];

  const updateData = (next) => onUpdate({ ...data, ...next });

  const updatePackage = (index, field, value) => {
    const nextPackages = packages.map((pkg, pkgIndex) =>
      pkgIndex === index ? { ...pkg, [field]: value } : pkg
    );
    updateData({ packages: nextPackages });
  };

  const updateRow = (packageIndex, rowIndex, field, value) => {
    const nextPackages = packages.map((pkg, pkgIndex) => {
      if (pkgIndex !== packageIndex) return pkg;
      const rows = Array.isArray(pkg.rows) ? pkg.rows : [];
      return {
        ...pkg,
        rows: rows.map((row, currentRowIndex) =>
          currentRowIndex === rowIndex ? { ...row, [field]: value } : row
        ),
      };
    });
    updateData({ packages: nextPackages });
  };

  const updateRowValues = (packageIndex, rowIndex, value) => {
    updateRow(
      packageIndex,
      rowIndex,
      'values',
      value.split('|').map((item) => item.trim())
    );
  };

  const addPackage = () => {
    updateData({ packages: [...packages, emptyPackage()] });
  };

  const removePackage = (index) => {
    updateData({ packages: packages.filter((_, packageIndex) => packageIndex !== index) });
  };

  const addRow = (packageIndex) => {
    const nextPackages = packages.map((pkg, pkgIndex) =>
      pkgIndex === packageIndex
        ? { ...pkg, rows: [...(pkg.rows || []), { label: '', values: ['', ''] }] }
        : pkg
    );
    updateData({ packages: nextPackages });
  };

  const removeRow = (packageIndex, rowIndex) => {
    const nextPackages = packages.map((pkg, pkgIndex) =>
      pkgIndex === packageIndex
        ? { ...pkg, rows: (pkg.rows || []).filter((_, currentRowIndex) => currentRowIndex !== rowIndex) }
        : pkg
    );
    updateData({ packages: nextPackages });
  };

  const inputClass =
    'w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm placeholder:text-gray-400';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-black mb-2">Section Title</label>
          <input
            value={data.sectionTitle || ''}
            onChange={(e) => updateData({ sectionTitle: e.target.value })}
            className={inputClass}
            disabled={disabled}
            placeholder="Birthday Photographers Packages in Bangalore"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-2">Description</label>
          <textarea
            value={data.description || ''}
            onChange={(e) => updateData({ description: e.target.value })}
            className={`${inputClass} resize-none`}
            disabled={disabled}
            rows={4}
            placeholder="Enter short package description"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-black">Package Cards</h3>
        <button
          type="button"
          onClick={addPackage}
          disabled={disabled}
          className="px-4 py-2 bg-gray-900 text-white text-sm font-medium disabled:opacity-50"
        >
          Add Package
        </button>
      </div>

      {packages.length === 0 ? (
        <div className="border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          No package cards added yet.
        </div>
      ) : (
        <div className="space-y-5">
          {packages.map((pkg, packageIndex) => (
            <div key={packageIndex} className="border border-gray-200 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-black">Package {packageIndex + 1}</h4>
                <button
                  type="button"
                  onClick={() => removePackage(packageIndex)}
                  disabled={disabled}
                  className="text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  value={pkg.title || ''}
                  onChange={(e) => updatePackage(packageIndex, 'title', e.target.value)}
                  className={inputClass}
                  disabled={disabled}
                  placeholder="Package title"
                />
                <input
                  value={pkg.subtitle || ''}
                  onChange={(e) => updatePackage(packageIndex, 'subtitle', e.target.value)}
                  className={inputClass}
                  disabled={disabled}
                  placeholder="Subtitle"
                />
                <input
                  value={pkg.priceRange || ''}
                  onChange={(e) => updatePackage(packageIndex, 'priceRange', e.target.value)}
                  className={inputClass}
                  disabled={disabled}
                  placeholder="Rs 10,000 - 20,000"
                />
                <input
                  value={pkg.buttonText || ''}
                  onChange={(e) => updatePackage(packageIndex, 'buttonText', e.target.value)}
                  className={inputClass}
                  disabled={disabled}
                  placeholder="BOOK NOW"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-black">Table Rows</p>
                  <button
                    type="button"
                    onClick={() => addRow(packageIndex)}
                    disabled={disabled}
                    className="text-sm font-medium text-purple-600 disabled:opacity-50"
                  >
                    Add Row
                  </button>
                </div>

                {(pkg.rows || []).map((row, rowIndex) => (
                  <div key={rowIndex} className="grid grid-cols-12 gap-3 items-center">
                    <input
                      value={row.label || ''}
                      onChange={(e) => updateRow(packageIndex, rowIndex, 'label', e.target.value)}
                      className={`${inputClass} col-span-3`}
                      disabled={disabled}
                      placeholder="Label"
                    />
                    <input
                      value={(row.values || []).join(' | ')}
                      onChange={(e) => updateRowValues(packageIndex, rowIndex, e.target.value)}
                      className={`${inputClass} col-span-8`}
                      disabled={disabled}
                      placeholder="Column 1 | Column 2"
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(packageIndex, rowIndex)}
                      disabled={disabled}
                      className="col-span-1 text-sm text-red-600 disabled:opacity-50"
                    >
                      X
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ServicePricingPackages;
