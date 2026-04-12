import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import WeatherWidget from './WeatherWidget';
import CropCard from './CropCard';
import SimulationModal from './SimulationModal';
import { useLocation } from '../hooks/useLocation';
import { useWeather } from '../hooks/useWeather';
import { Sprout, LayoutDashboard, Heart, Settings, LogOut, ChevronRight, AlertCircle, X, User, Users, MapPin, Handshake } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const farmingTipsData = [
  {
    title: "Apply organic mulch to retain moisture.",
    content: "Mulching helps regulate soil temperature and prevents rapid water evaporation, which is especially crucial for balcony pots exposed to direct sunlight and wind. Use straw, wood chips, or dried leaves."
  },
  {
    title: "Water plants early in the morning.",
    content: "Watering in the morning gives moisture time to soak deep into the soil before the afternoon sun causes rapid evaporation, avoiding fungal diseases that thrive overnight in wet, cool conditions."
  },
  {
    title: "Check under leaves for early pests.",
    content: "Aphids and spider mites love to hide on the underside of plant leaves where they are shielded from the sun. A quick daily visual check allows you to catch infestations before they spread through your garden."
  },
  {
    title: "Companion planting deters pests.",
    content: "Planting basil near tomatoes or marigolds near your leafy greens can naturally repel common insects without the need for harsh chemical pesticides, while also attracting valuable pollinators."
  },
  {
    title: "Ensure adequate pot drainage.",
    content: "Urban pots without proper drainage holes will accumulate water at the bottom, which quickly leads to root rot. Always ensure holes are clear so excess water can escape."
  },
  {
    title: "Use neem oil as a gentle pesticide.",
    content: "When pests do appear, neem oil is a fantastic organic solution that acts as a repellent and disrupts insect life cycles without harming beneficial insects like bees and ladybugs."
  }
];

const mockNeighbors = [
  {
    id: 'n1',
    name: 'Vicky Sharma',
    avatar: 'https://ui-avatars.com/api/?name=Vicky+Sharma&background=10b981&color=fff',
    distance: '0.8 miles',
    bio: 'Balcony gardener obsessed with herbs.',
    have: ['mint', 'lettuce'],
    want: ['tomato']
  },
  {
    id: 'n2',
    name: 'Satyam Kumar',
    avatar: 'https://ui-avatars.com/api/?name=Satyam+Kumar&background=3b82f6&color=fff',
    distance: '1.2 miles',
    bio: 'Rooftop farmer expanding to root vegetables.',
    have: ['zucchini', 'radish'],
    want: ['spinach']
  },
  {
    id: 'n3',
    name: 'Raj Patel',
    avatar: 'https://ui-avatars.com/api/?name=Raj+Patel&background=f59e0b&color=fff',
    distance: '2.5 miles',
    bio: 'First year growing, testing out strawberries!',
    have: ['strawberry'],
    want: ['basil', 'mint']
  }
];

const Dashboard = ({ user, onLogout }) => {
  const { location, loading: locLoading, error: locError } = useLocation();
  const { weather, loading: weatherLoading, error: weatherError } = useWeather(
    location?.latitude, 
    location?.longitude
  );

  const [recommendations, setRecommendations] = useState([]);
  const [allCrops, setAllCrops] = useState([]);
  const [savedCrops, setSavedCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('explore');
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [activeSimulations, setActiveSimulations] = useState([]);
  const [isAddSimulDropdownOpen, setIsAddSimulDropdownOpen] = useState(false);
  const [isTipExpanded, setIsTipExpanded] = useState(false);

  // Trade States
  const [activeTradeNeighbor, setActiveTradeNeighbor] = useState(null);
  const [selectedTradeCrop, setSelectedTradeCrop] = useState(null);
  const [tradeSentTo, setTradeSentTo] = useState(null);

  const [farmerProfile, setFarmerProfile] = useState(() => {
    const saved = localStorage.getItem(`urbanfarm_profile_${user?.uid || 'default'}`);
    return saved ? JSON.parse(saved) : {
      displayName: user?.displayName || 'Farmer',
      farmName: "My Urban Oasis",
      spaceType: 'balcony',
      sunlightHours: 6,
      experienceLevel: 'Beginner'
    };
  });

  useEffect(() => {
    localStorage.setItem(`urbanfarm_profile_${user?.uid || 'default'}`, JSON.stringify(farmerProfile));
  }, [farmerProfile, user]);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % farmingTipsData.length);
    }, 6000);
    return () => clearInterval(tipInterval);
  }, []);

  useEffect(() => {
    const fetchAllCrops = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        const response = await axios.get(`${API_URL}/api/crops`);
        setAllCrops(response.data.crops);
      } catch (err) {
        console.error('Failed to fetch all crops', err);
      }
    };
    fetchAllCrops();
  }, []);

  useEffect(() => {
    if (weather) {
      const fetchRecommendations = async () => {
        try {
          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
          const response = await axios.post(`${API_URL}/api/recommendations`, {
            temperature: weather.temp,
            humidity: weather.humidity,
            spaceType: farmerProfile.spaceType,
            season: 'summer'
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

  const handleSaveCrop = (crop) => {
    if (!savedCrops.find(c => c.id === crop.id)) {
      setSavedCrops([...savedCrops, crop]);
    } else {
      setSavedCrops(savedCrops.filter(c => c.id !== crop.id));
    }
  };

  const handleRemoveSavedCrop = (cropId) => {
    setSavedCrops(savedCrops.filter(c => c.id !== cropId));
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
          <button 
            onClick={() => setActiveTab('community')}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${
              activeTab === 'community' ? 'bg-white shadow-sm text-nature-600' : 'text-gray-500 hover:bg-white/50'
            }`}
          >
            <Users size={20} /> Community
          </button>
          <div className="mt-auto pt-8 flex flex-col gap-2">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${
                activeTab === 'profile' ? 'bg-white shadow-sm text-nature-600' : 'text-gray-500 hover:bg-white/50'
              }`}
            >
              <User size={20} /> Farmer Profile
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
                          {farmingTipsData[currentTipIndex].title}
                        </motion.h3>
                      </AnimatePresence>
                    </div>
                    <button 
                      onClick={() => setIsTipExpanded(true)}
                      className="flex items-center gap-2 text-sm font-bold bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-xl hover:bg-white/30 transition-all w-max mt-auto"
                    >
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
                          onSave={() => handleSaveCrop(crop)}
                          isSaved={savedCrops.some(c => c.id === crop.id)}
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
                {savedCrops.map((crop) => (
                  <CropCard 
                    key={`saved-${crop.id}`} 
                    crop={crop} 
                    onSimulate={handleSimulate} 
                    variant="saved" 
                    onRemove={() => handleRemoveSavedCrop(crop.id)}
                  />
                ))}
                {savedCrops.length === 0 && (
                  <div className="col-span-full py-12 text-center bg-gray-100 border-2 border-dashed border-gray-200 rounded-3xl">
                    <p className="text-gray-400 font-bold">You haven't saved any crops yet. Explore recommendations to add some!</p>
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
                           {allCrops.filter(r => !activeSimulations.find(a => a.id === r.id)).map(r => (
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

          {activeTab === 'profile' && (
            <div className="animate-fade-in space-y-8">
              <header className="mb-10">
                <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-3 flex items-center gap-3">
                  Farmer Profile <User className="text-nature-600" />
                </h1>
                <p className="text-gray-500 font-medium text-lg max-w-xl">
                  Customize your environment to get the most accurate AI crop recommendations.
                </p>
              </header>

              <div className="grid md:grid-cols-3 gap-8">
                {/* Stats & Identity */}
                <div className="space-y-6">
                  <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 flex flex-col items-center text-center relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-32 nature-gradient"></div>
                    <div className="relative mt-8 w-24 h-24 bg-white rounded-full p-2 shadow-xl flex items-center justify-center z-10 w-max h-max">
                      <div className="w-20 h-20 bg-nature-50 rounded-full flex items-center justify-center text-nature-600">
                        <User size={40} />
                      </div>
                    </div>
                    <h2 className="mt-4 text-2xl font-black text-gray-900">{farmerProfile.displayName}</h2>
                    <p className="text-gray-500 font-bold mb-6">{farmerProfile.farmName}</p>
                    <div className="w-full grid grid-cols-2 gap-4 border-t border-gray-50 pt-6">
                      <div>
                        <p className="text-3xl font-black text-nature-600">{savedCrops.length}</p>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">Crops</p>
                      </div>
                      <div>
                        <p className="text-3xl font-black text-blue-500">{activeSimulations.length}</p>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">Simulations</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Forms */}
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-extrabold text-gray-900 mb-6">Personal Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Display Name</label>
                        <input 
                          type="text" 
                          value={farmerProfile.displayName}
                          onChange={(e) => setFarmerProfile({...farmerProfile, displayName: e.target.value})}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-nature-500 focus:bg-white transition-all font-medium text-gray-900 outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Farm Name</label>
                        <input 
                          type="text" 
                          value={farmerProfile.farmName}
                          onChange={(e) => setFarmerProfile({...farmerProfile, farmName: e.target.value})}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-nature-500 focus:bg-white transition-all font-medium text-gray-900 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                      <Sprout size={20} className="text-nature-600" /> Environment Configuration
                    </h3>
                    <div className="space-y-6">
                      <div className="space-y-2">
                         <label className="text-sm font-bold text-gray-700">Available Space Type</label>
                         <select 
                            value={farmerProfile.spaceType}
                            onChange={(e) => setFarmerProfile({...farmerProfile, spaceType: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-nature-500 focus:bg-white transition-all font-medium text-gray-900 outline-none cursor-pointer"
                         >
                            <option value="balcony">Balcony</option>
                            <option value="rooftop">Rooftop</option>
                            <option value="garden">Backyard Garden</option>
                            <option value="windowsill">Windowsill</option>
                         </select>
                         <p className="text-xs text-gray-500 font-medium">Affects the types of plants recommended for you based on typical space limitations.</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-gray-700">Experience Level</label>
                          <select 
                              value={farmerProfile.experienceLevel}
                              onChange={(e) => setFarmerProfile({...farmerProfile, experienceLevel: e.target.value})}
                              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-nature-500 focus:bg-white transition-all font-medium text-gray-900 outline-none cursor-pointer"
                           >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Expert">Expert</option>
                           </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-gray-700">Est. Daily Sunlight (Hours)</label>
                          <input 
                            type="number" 
                            min="0" max="24"
                            value={farmerProfile.sunlightHours}
                            onChange={(e) => setFarmerProfile({...farmerProfile, sunlightHours: Number(e.target.value)})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-nature-500 focus:bg-white transition-all font-medium text-gray-900 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'community' && (
            <div className="animate-fade-in space-y-8">
              <header className="mb-10">
                <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-3 flex items-center gap-3">
                  Crop Swap <Handshake className="text-nature-600" />
                </h1>
                <p className="text-gray-500 font-medium text-lg max-w-xl">
                  Connect with nearby urban farmers to trade your excess harvests.
                </p>
              </header>

              {/* Map Placeholder */}
              <div className="w-full h-48 bg-nature-50 rounded-[2rem] border-2 border-dashed border-nature-200 flex flex-col items-center justify-center relative overflow-hidden group">
                <MapPin size={32} className="text-nature-600 mb-3 drop-shadow-xl rounded-full" />
                <p className="text-nature-800 font-extrabold text-lg">Searching 5-mile radius...</p>
                <p className="text-nature-600 text-sm font-medium">Found {mockNeighbors.length} active farmers near you</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {mockNeighbors.map(neighbor => (
                  <div key={neighbor.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative">
                    <div className="flex items-center gap-4 mb-4">
                      <img src={neighbor.avatar} alt={neighbor.name} className="w-16 h-16 rounded-full object-cover border-2 border-nature-100 p-0.5" />
                      <div>
                        <h3 className="font-extrabold text-lg text-gray-900">{neighbor.name}</h3>
                        <p className="text-xs font-bold text-nature-600 flex items-center gap-1"><MapPin size={12}/> {neighbor.distance}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mb-6 flex-1 italic">"{neighbor.bio}"</p>
                    
                    <div className="space-y-4 mb-6 pt-4 border-t border-gray-50">
                      <div>
                        <p className="text-xs uppercase font-extrabold text-gray-400 tracking-wider mb-2">They Have Excess</p>
                        <div className="flex flex-wrap gap-2">
                          {neighbor.have.map(cropId => {
                            const crop = allCrops.find(c => c.id === cropId);
                            return crop ? (
                              <span key={`have-${cropId}`} className="px-3 py-1 bg-nature-50 text-nature-700 rounded-full text-xs font-bold flex items-center gap-2">
                                <img src={crop.image} className="w-4 h-4 rounded-full object-cover" />
                                {crop.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs uppercase font-extrabold text-gray-400 tracking-wider mb-2">They Are Looking For</p>
                        <div className="flex flex-wrap gap-2">
                          {neighbor.want.map(cropId => {
                            const crop = allCrops.find(c => c.id === cropId);
                            const iHaveThis = savedCrops.some(saved => saved.id === cropId);
                            return crop ? (
                              <span key={`want-${cropId}`} className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 ${iHaveThis ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-400 shadow-sm' : 'bg-gray-100 text-gray-600'}`}>
                                <img src={crop.image} className="w-4 h-4 rounded-full object-cover" />
                                {crop.name} {iHaveThis && '✨ Match!'}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                    </div>

                    {tradeSentTo === neighbor.id ? (
                      <button disabled className="w-full py-3 bg-nature-50 text-nature-600 rounded-xl font-bold flex items-center justify-center gap-2">
                         Trade Request Sent!
                      </button>
                    ) : (
                      <button 
                        onClick={() => setActiveTradeNeighbor(neighbor)}
                        className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-nature-600 transition-colors"
                      >
                         <Handshake size={16} /> Propose Swap
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Tip Expanded Modal */}
      <AnimatePresence>
        {isTipExpanded && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
              onClick={() => setIsTipExpanded(false)} 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[2rem] p-8 max-w-lg w-full relative z-10 shadow-2xl"
            >
              <button 
                onClick={() => setIsTipExpanded(false)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                >
                <X size={20} />
              </button>
              <div className="w-12 h-12 bg-nature-100 text-nature-600 rounded-full flex items-center justify-center mb-6">
                <Sprout size={24} />
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight leading-tight">{farmingTipsData[currentTipIndex].title}</h2>
              <p className="text-lg text-gray-600 leading-relaxed font-medium">
                {farmingTipsData[currentTipIndex].content}
              </p>
              <button 
                onClick={() => setIsTipExpanded(false)}
                className="mt-8 w-full py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors"
              >
                Close tip
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Trade Expansion Modal */}
      <AnimatePresence>
        {activeTradeNeighbor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
              onClick={() => setActiveTradeNeighbor(null)} 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[2rem] p-8 max-w-lg w-full relative z-10 shadow-2xl"
            >
              <button 
                onClick={() => setActiveTradeNeighbor(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full border-4 border-white shadow-lg z-10 bg-nature-500 text-white flex items-center justify-center font-bold text-xl">
                     You
                  </div>
                  <Handshake size={32} className="text-gray-300" />
                  <img src={activeTradeNeighbor.avatar} className="w-16 h-16 rounded-full border-4 border-white shadow-lg z-10 object-cover" />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Trade with {activeTradeNeighbor.name.split(' ')[0]}</h2>
                <p className="text-gray-500 font-medium">Select one of your saved crops to offer in exchange.</p>
              </div>

              <div className="space-y-4 mb-8">
                <p className="text-xs uppercase font-extrabold text-gray-400 tracking-wider">Offer from your inventory</p>
                {savedCrops.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {savedCrops.map(crop => (
                      <button 
                        key={`offer-${crop.id}`}
                        onClick={() => setSelectedTradeCrop(crop.id)}
                        className={`p-3 rounded-xl border-2 flex items-center gap-3 transition-all ${
                          selectedTradeCrop === crop.id ? 'border-nature-500 bg-nature-50' : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <img src={crop.image} className="w-8 h-8 rounded-full object-cover" />
                        <span className="font-bold text-sm text-gray-900 truncate">{crop.name}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-amber-50 text-amber-800 rounded-xl text-sm font-bold border border-amber-200">
                    You don't have any saved crops to trade yet! Add some from the Explore tab.
                  </div>
                )}
              </div>

              <button 
                disabled={!selectedTradeCrop}
                onClick={() => {
                  setTradeSentTo(activeTradeNeighbor.id);
                  setActiveTradeNeighbor(null);
                  setSelectedTradeCrop(null);
                }}
                className="w-full py-4 bg-nature-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-nature-700 transition-colors disabled:opacity-50 disabled:bg-gray-300"
              >
                Send Offer
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
