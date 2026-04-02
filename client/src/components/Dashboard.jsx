import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import WeatherWidget from './WeatherWidget';
import CropCard from './CropCard';
import SimulationModal from './SimulationModal';
import { useLocation } from '../hooks/useLocation';
import { useWeather } from '../hooks/useWeather';
import { Sprout, LayoutDashboard, Heart, Settings, LogOut, ChevronRight, AlertCircle, X } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = ({ user, onLogout }) => {
  const { location, loading: locLoading, error: locError } = useLocation();
  const { weather, loading: weatherLoading, error: weatherError } = useWeather(
    location?.latitude, 
    location?.longitude
  );

  const [recommendations, setRecommendations] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('explore');
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [activeSimulations, setActiveSimulations] = useState([]);
  const [isAddSimulDropdownOpen, setIsAddSimulDropdownOpen] = useState(false);

  const farmingTips = [
    "Apply organic mulch to retain moisture.",
    "Water plants early in the morning.",
    "Check under leaves for early signs of pests.",
    "Companion planting can naturally deter pests.",
    "Ensure your pots have adequate drainage.",
    "Use neem oil as a gentle, natural pesticide."
  ];

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % farmingTips.length);
    }, 6000);
    return () => clearInterval(tipInterval);
  }, []);

  useEffect(() => {
    if (weather) {
      const fetchRecommendations = async () => {
        try {
          const response = await axios.post('http://localhost:5001/api/recommendations', {
            temperature: weather.temp,
            humidity: weather.humidity,
            spaceType: 'rooftop', // Default or user-selected
            season: 'summer'      // Calculated or user-selected
          });
          setRecommendations(response.data.recommendations);
          setActiveSimulations(response.data.recommendations.slice(0, 2));
        } catch (err) {
          console.error('Failed to fetch recommendations', err);
        }
      };
      fetchRecommendations();
    }
  }, [weather]);

  const handleSimulate = (crop) => {
    setSelectedCrop(crop);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar user={user} />
      
      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-10 flex flex-col md:flex-row gap-10">
        {/* Sidebar */}
        <aside className="md:w-64 flex flex-col gap-2 shrink-0">
          <button 
            onClick={() => setActiveTab('explore')}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${
              activeTab === 'explore' ? 'bg-white shadow-sm text-nature-600' : 'text-gray-500 hover:bg-white/50'
            }`}
          >
            <LayoutDashboard size={20} /> Explore
          </button>
          <button 
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${
              activeTab === 'saved' ? 'bg-white shadow-sm text-nature-600' : 'text-gray-500 hover:bg-white/50'
            }`}
          >
            <Heart size={20} /> My Crops
          </button>
          <button 
            onClick={() => setActiveTab('simulation')}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${
              activeTab === 'simulation' ? 'bg-white shadow-sm text-nature-600' : 'text-gray-500 hover:bg-white/50'
            }`}
          >
            <Sprout size={20} /> Simulations
          </button>
          <div className="mt-auto pt-8 flex flex-col gap-2">
            <button className="flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-gray-500 hover:bg-white/50 transition-all">
              <Settings size={20} /> Settings
            </button>
            <button 
              onClick={onLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-red-500 hover:bg-red-50 transition-all"
            >
              <LogOut size={20} /> Logout
            </button>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 space-y-8">
          {activeTab === 'explore' && (
            <div className="animate-fade-in space-y-8">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <header className="mb-10">
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 tracking-tight mb-3 flex items-center gap-3">
                      Hi, {user?.displayName || 'Farmer'} <span className="animate-wave inline-block origin-bottom-right">👋</span>
                    </h1>
                    <p className="text-gray-500 font-medium text-lg max-w-xl">
                      Ready to optimize your urban farm today? Here's what's happening.
                    </p>
                  </header>
                  <WeatherWidget weather={weather} loading={weatherLoading} error={weatherError} />
                </div>
                
                <div className="space-y-6 flex flex-col justify-end">
                  <div className="glass-card nature-gradient p-8 rounded-[2rem] text-white shadow-xl shadow-emerald-100 hover:-translate-y-1 transition-transform relative overflow-hidden group min-h-[240px] flex flex-col">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-[40px] group-hover:opacity-20 transition-opacity"></div>
                    <p className="text-xs uppercase font-black tracking-widest mb-3 opacity-90 flex items-center gap-2">
                      <Sprout size={16} /> Daily Farming Tip
                    </p>
                    <div className="flex-1 relative mb-6">
                      <AnimatePresence mode="wait">
                        <motion.h3 
                          key={currentTipIndex}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.4 }}
                          className="text-2xl font-bold leading-tight absolute inset-0 pt-2"
                        >
                          {farmingTips[currentTipIndex]}
                        </motion.h3>
                      </AnimatePresence>
                    </div>
                    <button className="flex items-center gap-2 text-sm font-bold bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-xl hover:bg-white/30 transition-all w-max mt-auto">
                      Read more <ChevronRight size={16} />
                    </button>
                  </div>

                  <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3 text-red-500 font-bold mb-3">
                      <AlertCircle size={20} className="animate-pulse" />
                      <span className="text-xs uppercase tracking-widest font-black">Pest Alert</span>
                    </div>
                    <p className="text-base font-extrabold text-gray-900 mb-1">Aphid risk is moderate</p>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed">Keep an eye on lettuce and spinach leaves today.</p>
                  </div>
                </div>
              </div>

              <section>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-extrabold text-gray-900">Recommended for You</h2>
                    <p className="text-sm text-gray-500 font-medium">Based on local climate & balcony suitability</p>
                  </div>
                  <button className="text-nature-600 font-bold text-sm flex items-center gap-1 hover:underline">
                    View all <ChevronRight size={16} />
                  </button>
                </div>

                <motion.div 
                  initial="hidden"
                  animate="show"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 }
                    }
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
                >
                  {recommendations.length > 0 ? (
                    recommendations.map(crop => (
                      <motion.div key={crop.id} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
                        <CropCard 
                          key={crop.id} 
                          crop={crop} 
                          onSimulate={handleSimulate} 
                        />
                      </motion.div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 text-center bg-gray-100 border-2 border-dashed border-gray-200 rounded-3xl">
                      <p className="text-gray-400 font-bold">No recommendations found for current climate.</p>
                    </div>
                  )}
                </motion.div>
              </section>
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="animate-fade-in space-y-8">
              <header className="mb-10">
                <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-3 flex items-center gap-3">
                  My Crops <Heart className="text-red-500 fill-red-500" />
                </h1>
                <p className="text-gray-500 font-medium text-lg max-w-xl">
                  Track and manage the crops you are currently growing.
                </p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {recommendations.slice(0, 2).map((crop) => (
                  <CropCard key={`saved-${crop.id}`} crop={crop} onSimulate={handleSimulate} variant="saved" />
                ))}
                {recommendations.length === 0 && (
                  <div className="col-span-full py-12 text-center bg-gray-100 border-2 border-dashed border-gray-200 rounded-3xl">
                    <p className="text-gray-400 font-bold">You haven't saved any crops yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'simulation' && (
            <div className="animate-fade-in space-y-8">
              <header className="mb-10">
                <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-3 flex items-center gap-3">
                  Simulations <Sprout className="text-nature-600" />
                </h1>
                <p className="text-gray-500 font-medium text-lg max-w-xl">
                  Run growth simulations on different crops to plan your harvests.
                </p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 relative">
                {activeSimulations.map(crop => (
                  <motion.div 
                    key={`sim-${crop.id}`} 
                    whileHover={{ scale: 1.02 }} 
                    className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center group cursor-pointer hover:shadow-[0_20px_40px_rgb(16,185,129,0.15)] transition-all relative" 
                    onClick={() => handleSimulate(crop)}
                  >
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActiveSimulations(activeSimulations.filter(c => c.id !== crop.id)); }}
                      className="absolute top-4 right-4 text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors z-20"
                    >
                      <X size={16} />
                    </button>
                    <img src={crop.image} alt={crop.name} className="w-24 h-24 object-cover rounded-full mb-4 shadow-sm group-hover:scale-110 transition-transform duration-500 ease-out"/>
                    <h3 className="font-extrabold text-xl mb-1 text-gray-900">{crop.name}</h3>
                    <p className="text-sm text-gray-500 font-bold mb-4">{crop.growthTimeline} days to harvest</p>
                    <button className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2">
                      <Sprout size={16} /> Run Simulation
                    </button>
                  </motion.div>
                ))}
                
                {/* Add New Simulation Card */}
                <div 
                  className="bg-nature-50 border-2 border-dashed border-nature-200 rounded-[2rem] p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-nature-100 hover:border-nature-300 transition-all min-h-[280px] relative" 
                  onClick={() => setIsAddSimulDropdownOpen(!isAddSimulDropdownOpen)}
                >
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                      <Sprout size={24} className="text-nature-600" />
                  </div>
                  <h3 className="font-extrabold text-xl mb-1 text-nature-800">Add Crop</h3>
                  <p className="text-sm text-nature-600 font-medium px-4">Select a new crop to add to your simulation bench</p>
                  
                  {isAddSimulDropdownOpen && (
                     <div className="absolute top-[100%] mt-4 w-64 bg-white rounded-3xl shadow-2xl border border-gray-100 p-3 z-[100]">
                         <p className="text-xs font-black uppercase text-gray-400 mb-2 text-left pl-2 tracking-widest">Available Crops</p>
                         <div className="max-h-[250px] overflow-y-auto pr-1">
                           {recommendations.filter(r => !activeSimulations.find(a => a.id === r.id)).map(r => (
                               <button 
                                 key={r.id} 
                                 onClick={(e) => { 
                                  e.stopPropagation(); 
                                  setActiveSimulations([...activeSimulations, r]); 
                                  setIsAddSimulDropdownOpen(false); 
                                 }} 
                                 className="w-full text-left px-3 py-3 hover:bg-gray-50 rounded-2xl font-bold flex items-center gap-3 transition-colors mb-1"
                               >
                                   <img src={r.image} className="w-8 h-8 rounded-full object-cover shrink-0" /> 
                                   <span className="truncate text-sm">{r.name}</span>
                               </button>
                           ))}
                         </div>
                     </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedCrop && (
        <SimulationModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          crop={selectedCrop} 
        />
      )}
    </div>
  );
};

export default Dashboard;
