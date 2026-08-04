'use client';

import { useState } from 'react';

export default function AdminServicePageManager() {
  const [formData, setFormData] = useState({
    category: 'CORPORATE',
    title: '',
    description: '',
    eventsCount: '',
    timeline: '',
    startingPrice: '',
    includedServices: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Convert comma-separated services string into an array
    const payload = {
      ...formData,
      includedServices: formData.includedServices.split(',').map((s) => s.trim()),
    };

    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert('Service Card added successfully!');
      setFormData({ category: 'CORPORATE', title: '', description: '', eventsCount: '', timeline: '', startingPrice: '', includedServices: '' });
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto bg-white rounded-xl shadow border">
      <h1 className="text-2xl font-bold mb-6">Add New Service Card</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Category Tag</label>
          <input 
            type="text" 
            placeholder="e.g. CORPORATE" 
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full border p-2 rounded"
            required 
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Service Title</label>
          <input 
            type="text" 
            placeholder="e.g. Product Launch Events" 
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full border p-2 rounded"
            required 
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Description</label>
          <textarea 
            placeholder="Short description..." 
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border p-2 rounded"
            rows={3}
            required 
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <input 
            type="text" 
            placeholder="195+ Events" 
            value={formData.eventsCount}
            onChange={(e) => setFormData({ ...formData, eventsCount: e.target.value })}
            className="border p-2 rounded"
          />
          <input 
            type="text" 
            placeholder="30-90 Days" 
            value={formData.timeline}
            onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
            className="border p-2 rounded"
          />
          <input 
            type="text" 
            placeholder="From 2.5L" 
            value={formData.startingPrice}
            onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
            className="border p-2 rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Included Services (Comma separated)</label>
          <input 
            type="text" 
            placeholder="Photography, Decoration, Catering, AV Systems" 
            value={formData.includedServices}
            onChange={(e) => setFormData({ ...formData, includedServices: e.target.value })}
            className="w-full border p-2 rounded"
            required 
          />
        </div>

        <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700">
          Save & Publish Card
        </button>
      </form>
    </div>
  );
}