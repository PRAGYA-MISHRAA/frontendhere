import React, { useState } from 'react';
import { Search, Bell, ChevronDown, Filter } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const ProductionTopBar: React.FC = () => {
  const [notifications, setNotifications] = useState(5);
  const location = useLocation();
  
  const getPageTitle = () => {
    switch(location.pathname) {
      case '/production': return 'Production Dashboard';
      case '/production/board': return 'Production Board';
      case '/production/orders': return 'Production Orders';
      case '/production/reports': return 'Production Reports';
      case '/production/settings': return 'Production Settings';
      default: return 'Production Module';
    }
  };

  return (
    <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
      <div className="flex items-center justify-between">
        {/* Left side - Title and Breadcrumb */}
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{getPageTitle()}</h1>
          <p className="text-sm text-gray-600 mt-1">Track and manage production workflow</p>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center space-x-4">
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders, styles..."
              className="pl-10 pr-4 py-2.5 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
            />
          </div>

          {/* Filters */}
          <button className="flex items-center space-x-2 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Filters</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-6 h-6" />
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </button>
          </div>

          {/* User Profile */}
          <div className="flex items-center space-x-3 border-l border-gray-200 pl-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center">
                <span className="text-white font-semibold">PM</span>
              </div>
              <div className="hidden md:block">
                <h4 className="text-sm font-semibold text-gray-900">Alex Morgan</h4>
                <p className="text-xs text-gray-500">Production Manager</p>
              </div>
              <ChevronDown className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductionTopBar;