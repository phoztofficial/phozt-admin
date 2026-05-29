import React, { useState } from 'react';

const CustomerNotification = () => {
  const [activeTab, setActiveTab] = useState('compose');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="bg-white border border-black shadow-sm mt-8 p-6">
      {/* Header */}
      <h2 className="text-xl font-medium mb-4">Push Notification</h2>

      {/* Tabs */}
      <div className="flex gap-6 border-b mb-6 text-sm">
        {[
          { key: 'compose', label: 'Compose Notification' },
          { key: 'history', label: 'Notification History' },
          { key: 'settings', label: 'Settings' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`pb-2 ${
              activeTab === tab.key
                ? 'border-b-2 border-blue-600 text-blue-600 font-medium'
                : 'text-gray-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Compose Notification */}
      {activeTab === 'compose' && (
        <div className="grid grid-cols-2 gap-8">
          {/* Left Form */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-1">
                Notification Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 text-sm outline-none resize-none"
              />
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Schedule</p>
              <div className="flex gap-2">
                <button className="border px-4 py-1 text-sm">Send Now</button>
                <button className="border px-4 py-1 text-sm">
                  Schedule for later
                </button>
              </div>
            </div>

            <button className="border px-4 py-2 text-sm flex items-center gap-2 w-fit">
              Send Notification
            </button>
          </div>

          {/* Preview */}
          <div>
            <p className="text-sm font-medium mb-2">Preview</p>
            <div className="border p-4 text-sm bg-gray-50">
              <p className="font-medium">
                {title || 'This is a preview of your notification message.'}
              </p>
              <p className="mt-1 text-gray-700">
                {message || 'It will appear like this to your customers.'}
              </p>
              <p className="text-xs text-gray-400 mt-2">Just now</p>
            </div>
          </div>
        </div>
      )}

      {/* Other tabs placeholders */}
      {activeTab !== 'compose' && (
        <div className="text-gray-500 text-sm py-8 text-center">
          UI not available
        </div>
      )}
    </div>
  );
};

export default CustomerNotification;
