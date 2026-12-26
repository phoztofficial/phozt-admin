import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect } from 'react';
import uploadImg from './../../assets/Icons/uploadImg.png';
import tag from '../../assets/Icons/tag.png'; 
import { useDispatch, useSelector } from 'react-redux';
import { fetchPrimaryFooter, upsertPrimaryFooter } from '../../redux/footerSlice';

const LogoAndQuote = () => {
  const dispatch = useDispatch();
  const { primaryFooter, loading } = useSelector(state => state.footer);
  
  // Use quote state directly, not formData with tagline
  const [quote, setQuote] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  useEffect(() => {
    dispatch(fetchPrimaryFooter());
  }, [dispatch]);

  useEffect(() => {
    if (primaryFooter) {
      // Set quote from primaryFooter.quote
      setQuote(primaryFooter.quote || '');
      if (primaryFooter.logo) {
        setLogoPreview(primaryFooter.logo);
      }
    }
  }, [primaryFooter]);

  const handleQuoteChange = (e) => {
    setQuote(e.target.value);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setLogoPreview(previewUrl);
    }
  };

  const handleSave = async () => {
    try {
      // Prepare the complete footer data matching the schema
      const footerData = {
        // Use quote field as per schema
        quote: quote,
        
        // Preserve existing data from primaryFooter
        knowUs: primaryFooter?.knowUs || [],
        services: primaryFooter?.services || [],
        needToKnow: primaryFooter?.needToKnow || [],
        socialLinks: primaryFooter?.socialLinks || [],
      };

      // Only include existing logo if no new file
      if (!logoFile && primaryFooter?.logo) {
        footerData.logo = primaryFooter.logo;
      }

      console.log('Sending footer data:', footerData); // Debug log

      await dispatch(upsertPrimaryFooter({ 
        data: footerData, 
        logoFile: logoFile || null 
      })).unwrap();
      
      alert('Logo and quote saved successfully!');
      dispatch(fetchPrimaryFooter()); // Refresh data
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save: ' + (error.message || error));
    }
  };

  return (
    <div className="space-y-3 mb-5">
      <div className="max-w-xs">
        <label className="block text-[20px] font-semibold text-black mb-1">
          Footer Logo
        </label>
        
        {/* Logo Preview */}
        {logoPreview && (
          <div className="mb-3">
            <img 
              src={resolveImageUrl(logoPreview)} 
              alt="Logo preview" 
              className="w-32 h-32 object-contain border border-gray-300 rounded"
            />
          </div>
        )}
        
        <div className="flex items-center gap-2 px-3 py-2 border border-black bg-white">
          <img src={resolveImageUrl(uploadImg)} alt="upload" className="w-4 h-4" />
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            className="w-40 text-[14px] font-semibold placeholder:text-black outline-none"
          />
        </div>
      </div>

      <div className="max-w-xs">
        <label className="block text-[20px] font-semibold text-black mb-1">
          Quote
        </label>
        <div className="flex items-center gap-2 px-3 py-2 border border-black bg-white">
          <img src={resolveImageUrl(tag)} alt="tag" className="w-4 h-4" />
          <input
            type="text"
            value={quote}
            onChange={handleQuoteChange}
            placeholder="Enter footer quote"
            className="w-40 text-[14px] text-black placeholder:text-black font-semibold outline-none"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="px-4 py-2 bg-[#6331F9] text-white rounded hover:bg-[#4f27c4] disabled:bg-gray-400"
      >
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
};

export default LogoAndQuote;