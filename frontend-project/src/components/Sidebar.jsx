import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ArrowDownCircle, 
  ArrowUpCircle,
  Boxes,
  Menu,
  X,
  BarChart3,
  TrendingUp,
  PieChart
} from 'lucide-react';
import { useState } from 'react';
import LogoutButton from './LogoutButton';

export default function Sidebar() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const menuItems = [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/spareparts', name: 'Spare Parts', icon: Package },
    { path: '/stockin', name: 'Stock In', icon: ArrowDownCircle },
    { path: '/stockout', name: 'Stock Out', icon: ArrowUpCircle },
    { path: '/analytics', name: 'Analytics', icon: TrendingUp },
    { path: '/reports', name: 'Reports', icon: BarChart3 },
  ];
  
  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };
  
  const SidebarContent = () => (
    <>
      <div className="p-4 md:p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <Boxes className="w-6 h-6 md:w-8 md:h-8 text-green-500" />
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white">SIMS</h1>
            <p className="text-xs text-gray-400 hidden md:block">Inventory Management</p>
          </div>
        </div>
      </div>
      
      <nav className="p-3 md:p-4 flex-1">
        <div className="space-y-1 md:space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 md:px-4 py-2 md:py-3 rounded-lg transition-all duration-200 group ${
                  active 
                    ? 'bg-green-600 text-white shadow-lg' 
                    : 'text-gray-300 hover:bg-gray-900 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 md:w-5 md:h-5 ${active ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                <span className="text-sm md:text-base font-medium">{item.name}</span>
                {active && (
                  <div className="ml-auto w-1 h-4 md:h-6 bg-white rounded-full"></div>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
      
      <div className="p-4 md:p-6 border-t border-gray-800">
        <div className="bg-green-900/30 rounded-lg p-3 md:p-4">
          <p className="text-xs text-gray-400">Stock Management</p>
          <p className="text-sm font-semibold text-white">v1.0.0</p>
        </div>
        <div className="mt-4">
          <LogoutButton />
        </div>
      </div>
    </>
  );
  
  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden fixed top-4 left-4 z-50 bg-black text-white p-2 rounded-lg shadow-lg"
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
      
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 md:w-72 bg-black text-white min-h-screen shadow-xl fixed left-0 top-0">
        <SidebarContent />
      </div>
      
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      {/* Mobile Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full w-64 bg-black text-white z-40 transform transition-transform duration-300 md:hidden
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <SidebarContent />
      </div>
    </>
  );
}