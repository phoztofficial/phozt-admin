import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect } from 'react';
import link from './../../assets/Icons/link.png';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPrimaryFooter, updatePrimaryFooterField, deletePrimaryFooterItem } from '../../redux/footerSlice';

const Services = () => {
  const dispatch = useDispatch();
  const { primaryFooter, loading } = useSelector(state => state.footer);
  
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({ label: '', link: '' });

  useEffect(() => {
    dispatch(fetchPrimaryFooter());
  }, [dispatch]);

  useEffect(() => {
    if (primaryFooter?.services) {
      setServices(primaryFooter.services);
    }
  }, [primaryFooter]);

  const handleAddService = async () => {
    if (!newService.label.trim() || !newService.link.trim()) {
      alert('Please enter both service name and link');
      return;
    }
    
    try {
      await dispatch(updatePrimaryFooterField({
        field: 'services',
        value: newService
      })).unwrap();
      
      setNewService({ label: '', link: '' });
      dispatch(fetchPrimaryFooter()); // Refresh data
      alert('Service added successfully!');
    } catch (error) {
      alert('Failed to add service: ' + error);
    }
  };

  const handleDeleteService = async (service) => {
    const serviceLabel = typeof service === 'object' ? service.label : service;
    if (window.confirm(`Are you sure you want to delete "${serviceLabel}"?`)) {
      try {
        await dispatch(deletePrimaryFooterItem({
          section: 'services',
          value: serviceLabel
        })).unwrap();
        
        dispatch(fetchPrimaryFooter()); // Refresh data
        alert('Service deleted successfully!');
      } catch (error) {
        alert('Failed to delete service: ' + error);
      }
    }
  };

  return (
    <div className="space-y-3 mb-5">
      <div className="max-w-md">
        <label className="block text-[20px] font-semibold text-black mb-3">
          Add Service
        </label>
        
        <div className="space-y-3 mb-4">
          {/* Service Name Input */}
          <div className="relative border border-black rounded bg-white">
            <input
              type="text"
              value={newService.label}
              onChange={(e) => setNewService({ ...newService, label: e.target.value })}
              placeholder="Enter service name (e.g., Photography)"
              className="w-full text-[14px] font-semibold placeholder:text-gray-400 outline-none px-3 py-2"
            />
          </div>
          
          {/* Service Link Input */}
          <div className="relative border border-black rounded bg-white">
            <input
              type="text"
              value={newService.link}
              onChange={(e) => setNewService({ ...newService, link: e.target.value })}
              placeholder="Enter service link (e.g., /services/photography)"
              className="w-full text-[14px] font-semibold placeholder:text-gray-400 outline-none px-3 py-2"
            />
            <img
              src={resolveImageUrl(link)}
              alt="link"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4"
            />
          </div>
          
          <button
            onClick={handleAddService}
            disabled={loading || !newService.label.trim() || !newService.link.trim()}
            className="px-4 py-2 bg-[#6331F9] text-white rounded hover:bg-[#4f27c4] disabled:bg-gray-400 whitespace-nowrap w-full"
          >
            Add Service
          </button>
        </div>
      </div>

      {/* Display existing services */}
      <div className="max-w-md">
        <h3 className="text-[18px] font-semibold text-black mb-3">Current Services:</h3>
        {loading ? (
          <p>Loading...</p>
        ) : services.length === 0 ? (
          <p className="text-gray-500">No services added yet</p>
        ) : (
          <div className="space-y-3">
            {services.map((service, index) => {
              // Handle both string (old format) and object (new format)
              const serviceLabel = typeof service === 'object' ? service.label : service;
              const serviceLink = typeof service === 'object' ? service.link : '#';
              
              return (
                <div key={index} className="border border-gray-200 rounded p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <img src={resolveImageUrl(link)} alt="link" className="w-4 h-4" />
                      <span className="text-[14px] font-medium">{serviceLabel}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteService(service)}
                      className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  {serviceLink && serviceLink !== '#' && (
                    <div className="text-xs text-[#6331F9] bg-purple-50 px-3 py-1 rounded">
                      {serviceLink}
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

export default Services;