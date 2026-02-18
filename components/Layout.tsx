
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChefHat, Home, Heart, Settings } from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'ホーム', icon: <Home size={20} /> },
    { path: '/favorites', label: 'お気に入り', icon: <Heart size={20} /> },
    { path: '/settings', label: '設定', icon: <Settings size={20} /> },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 pb-20 md:pb-0">
      <header className="sticky top-0 z-50 bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg">
            <ChefHat size={24} />
          </div>
          <span className="text-xl font-bold text-neutral-800 tracking-tight">コンダテット</span>
        </Link>
        <div className="w-8 h-8 rounded-full bg-neutral-200 overflow-hidden">
          <img src="https://picsum.photos/seed/user/100/100" alt="profile" />
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full p-4">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-6 py-2 flex justify-around md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-1 p-2 transition-colors ${
              location.pathname === item.path ? 'text-orange-500' : 'text-neutral-400'
            }`}
          >
            {item.icon}
            <span className="text-xs font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
