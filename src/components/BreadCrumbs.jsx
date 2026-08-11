// src/components/Breadcrumbs.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const Breadcrumbs = ({ items }) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center text-sm text-gray-600 flex-wrap">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {isLast ? (
              <span className="text-black font-medium">{item.label}</span>
            ) : (
              <button
                onClick={() => item.path && navigate(item.path, { state: item.state })}
                className="hover:text-black transition-colors"
              >
                {item.label}
              </button>
            )}
            {!isLast && <ChevronRight className="w-4 h-4 mx-2" />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default Breadcrumbs;