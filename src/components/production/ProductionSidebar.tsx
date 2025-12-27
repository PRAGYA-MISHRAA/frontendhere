import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  ListOrdered, 
  FileText, 
  Settings,
  Factory,
  Package,
  Truck,
  ClipboardCheck
} from 'lucide-react';

const ProductionSidebar: React.FC = () => {
  const navItems = [
    { path: '/production', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/production/board', icon: KanbanSquare, label: 'Production Board' },
    { path: '/production/orders', icon: ListOrdered, label: 'Orders' },
    { path: '/production/reports', icon: FileText, label: 'Reports' },
    { path: '/production/settings', icon: Settings, label: 'Settings' },
  ];

  const stageItems = [
    { icon: Factory, label: 'Dyeing/Printing', color: 'text-purple-600' },
    { icon: Package, label: 'Embroidery', color: 'text-blue-600' },
    { icon: ClipboardCheck, label: 'Cutting', color: 'text-green-600' },
    { icon: Factory, label: 'Stitching', color: 'text-yellow-600' },
    { icon: ClipboardCheck, label: 'Finishing & QC', color: 'text-red-600' },
    { icon: Package, label: 'Inventory Inward', color: 'text-purple-600' },
    { icon: Truck, label: 'Dispatch', color: 'text-indigo-600' },
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center">
            <Factory className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">LUXE<span className="text-emerald-600">PROD</span></h1>
            <p className="text-xs text-gray-500">Production Module</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">Main Navigation</h3>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Production Stages */}
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">Production Stages</h3>
          <ul className="space-y-1">
            {stageItems.map((item, index) => (
              <li key={item.label}>
                <div className="flex items-center space-x-3 px-3 py-2.5 text-gray-700">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color.replace('text', 'bg')} bg-opacity-10`}>
                    <item.icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-900 bg-gray-100 px-2 py-1 rounded">12</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* User Info */}
      <div className="absolute bottom-0 w-full p-4 border-t border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center">
            <span className="text-white font-semibold">PM</span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Production Manager</h4>
            <p className="text-xs text-gray-500">Production Department</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductionSidebar;