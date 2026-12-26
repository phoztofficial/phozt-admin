import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect } from 'react';
import link from './../../assets/Icons/link.png';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPrimaryFooter, updatePrimaryFooterField, deletePrimaryFooterItem } from '../../redux/footerSlice';

const KnowUs = () => {
  const dispatch = useDispatch();
  const { primaryFooter, loading } = useSelector(state => state.footer);
  
  const [knowUsItems, setKnowUsItems] = useState([]);
  const [newItem, setNewItem] = useState({ label: '', link: '' });

  useEffect(() => {
    dispatch(fetchPrimaryFooter());
  }, [dispatch]);

  useEffect(() => {
    if (primaryFooter?.knowUs) {
      setKnowUsItems(primaryFooter.knowUs);
    }
  }, [primaryFooter]);

  const handleAddItem = async () => {
    if (!newItem.label.trim() || !newItem.link.trim()) {
      alert('Please enter both label and link');
      return;
    }
    
    try {
      // For backward compatibility, we'll store as object with label and link
      // The backend needs to be updated to handle objects
      await dispatch(updatePrimaryFooterField({
        field: 'knowUs',
        value: newItem // This will be an object now
      })).unwrap();
      
      setNewItem({ label: '', link: '' });
      dispatch(fetchPrimaryFooter()); // Refresh data
      alert('Item added successfully!');
    } catch (error) {
      alert('Failed to add item: ' + error);
    }
  };

  const handleDeleteItem = async (item) => {
    const itemLabel = typeof item === 'object' ? item.label : item;
    if (window.confirm(`Are you sure you want to delete "${itemLabel}"?`)) {
      try {
        await dispatch(deletePrimaryFooterItem({
          section: 'knowUs',
          value: itemLabel // Pass the label for deletion
        })).unwrap();
        
        dispatch(fetchPrimaryFooter()); // Refresh data
        alert('Item deleted successfully!');
      } catch (error) {
        alert('Failed to delete item: ' + error);
      }
    }
  };

  return (
    <div className="space-y-3 mb-5">
      <div className="max-w-md">
        <label className="block text-[20px] font-semibold text-black mb-3">
          Add Know Us Item
        </label>
        
        <div className="space-y-3 mb-4">
          {/* Label Input */}
          <div className="relative border border-black rounded bg-white">
            <input
              type="text"
              value={newItem.label}
              onChange={(e) => setNewItem({ ...newItem, label: e.target.value })}
              placeholder="Enter label (e.g., About Us)"
              className="w-full text-[14px] font-semibold placeholder:text-gray-400 outline-none px-3 py-2"
            />
          </div>
          
          {/* Link Input */}
          <div className="relative border border-black rounded bg-white">
            <input
              type="text"
              value={newItem.link}
              onChange={(e) => setNewItem({ ...newItem, link: e.target.value })}
              placeholder="Enter link (e.g., /about-us)"
              className="w-full text-[14px] font-semibold placeholder:text-gray-400 outline-none px-3 py-2"
            />
            <img
              src={resolveImageUrl(link)}
              alt="link"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4"
            />
          </div>
          
          <button
            onClick={handleAddItem}
            disabled={loading || !newItem.label.trim() || !newItem.link.trim()}
            className="px-4 py-2 bg-[#6331F9] text-white rounded hover:bg-[#4f27c4] disabled:bg-gray-400 whitespace-nowrap w-full"
          >
            Add Item
          </button>
        </div>
      </div>

      {/* Display existing items */}
      <div className="max-w-md">
        <h3 className="text-[18px] font-semibold text-black mb-3">Current Know Us Items:</h3>
        {loading ? (
          <p>Loading...</p>
        ) : knowUsItems.length === 0 ? (
          <p className="text-gray-500">No items added yet</p>
        ) : (
          <div className="space-y-3">
            {knowUsItems.map((item, index) => {
              // Handle both string (old format) and object (new format)
              const itemLabel = typeof item === 'object' ? item.label : item;
              const itemLink = typeof item === 'object' ? item.link : '#';
              
              return (
                <div key={index} className="border border-gray-200 rounded p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <img src={resolveImageUrl(link)} alt="link" className="w-4 h-4" />
                      <span className="text-[14px] font-medium">{itemLabel}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteItem(item)}
                      className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  {itemLink && itemLink !== '#' && (
                    <div className="text-xs text-[#6331F9] bg-purple-50 px-3 py-1 rounded">
                      {itemLink}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowUs;