import React from 'react';
import { Leaf, User, Bell, Search } from 'lucide-react';

const Navbar = ({ user }) => {
  return (
    <nav className="sticky top-0 z-50 glass-card px-6 py-3 flex items-center justify-between mx-4 my-2 rounded-2xl">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 nature-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
          <Leaf size={24} />
        </div>
        <span className="font-bold text-xl tracking-tight text-nature-900">UrbanFarm AI</span>
      </div>

      <div className="hidden md:flex items-center bg-gray-100 px-4 py-2 rounded-full w-96 border border-transparent focus-within:border-nature-400 focus-within:bg-white transition-all">
        <Search size={18} className="text-gray-400" />
        <input 
          type="text" 
          placeholder="Search crops, tips, or guides..." 
          className="bg-transparent border-none focus:ring-0 w-full text-sm ml-2"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors relative">
          <Bell size={20} className="text-gray-600" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-gray-900">{user?.displayName || 'Farmer'}</p>
            <p className="text-[10px] text-gray-500">Premium Plan</p>
          </div>
          <div className="w-9 h-9 bg-nature-100 rounded-full flex items-center justify-center text-nature-700">
            <User size={20} />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
