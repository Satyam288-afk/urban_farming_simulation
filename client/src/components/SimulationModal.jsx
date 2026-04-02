import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sprout, Droplets, Sun, TrendingUp, AlertCircle, Activity } from 'lucide-react';

// Custom SVG Line Chart Component for impressive fluid data viz
const LineChart = ({ data, color, gradientId }) => {
  const max = 100;
  const safeData = data.length > 0 ? data : Array(20).fill(0);
  const points = safeData.map((d, i) => `${(i / (safeData.length - 1)) * 100},${100 - (d / max) * 100}`).join(' ');
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={`0,100 ${points} 100,100`} fill={`url(#${gradientId})`} />
      <polyline 
        points={points} 
        fill="none" 
        stroke={color} 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
    </svg>
  );
};

const SimulationModal = ({ isOpen, onClose, crop }) => {
  const [progress, setProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  
  // Real-time telemetry data state
  const [moistureData, setMoistureData] = useState(Array(20).fill(60));
  const [sunlightData, setSunlightData] = useState(Array(20).fill(40));
  const [healthScore, setHealthScore] = useState(100);

  const generateReport = () => {
    const reportContent = `
UrbanFarm AI - Growth Simulation Report
---------------------------------------
Crop: ${crop.name}
Simulated Time Elapsed: ${crop.growthTimeline} Days
Final Health Score: ${Math.floor(healthScore)} / 100
Average Soil Moisture: ${Math.floor(moistureData.reduce((a,b)=>a+b,0)/moistureData.length)}%
Average Sunlight Intake: ${Math.floor(sunlightData.reduce((a,b)=>a+b,0)/sunlightData.length)}%
Expected Yield: ${crop.baseYield} kg

AI Recommendation:
Based on standard urban balcony micro-climates, ${crop.name} runs a risk of dry-out during Phase 2. Consider adding an auto-drip system to maintain the projected ${crop.baseYield}kg yield.
---------------------------------------
Report generated on: ${new Date().toLocaleString()}
    `.trim();
    
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${crop.name.toLowerCase().replace(/\\s+/g, '_')}_simulation_report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (isOpen) {
      setIsSimulating(true);
      setProgress(0);
      setMoistureData(Array(20).fill(60));
      setSunlightData(Array(20).fill(40));
      setHealthScore(100);

      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsSimulating(false);
            return 100;
          }
          
          // Generate fluid mock data
          setMoistureData(current => {
             const last = current[current.length - 1];
             const next = Math.max(30, Math.min(90, last + (Math.random() * 10 - 5)));
             return [...current.slice(1), next];
          });
          setSunlightData(current => {
             const last = current[current.length - 1];
             const next = Math.max(20, Math.min(100, last + (Math.random() * 20 - 10)));
             return [...current.slice(1), next];
          });
          setHealthScore(prev => Math.max(70, Math.min(100, prev + (Math.random() * 1.5 - 0.5))));
          
          return prev + 1;
        });
      }, 70);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/40 backdrop-blur-md"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="relative w-full max-w-4xl bg-[#f8fafc]/95 backdrop-blur-2xl border border-white rounded-[2.5rem] overflow-hidden shadow-2xl p-6 sm:p-10 flex flex-col max-h-[95vh] overflow-y-auto"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-gray-200/50 hover:bg-gray-200 rounded-full transition-colors z-10"
          >
            <X size={24} className="text-gray-500" />
          </button>

          <header className="flex items-center gap-6 mb-8">
            <motion.div 
              animate={{ 
                scale: isSimulating ? [1, 1.05, 1] : 1,
                rotate: isSimulating ? [0, -3, 3, 0] : 0
              }}
              transition={{ repeat: isSimulating ? Infinity : 0, duration: 3 }}
              className="w-20 h-20 nature-gradient rounded-[2rem] flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-200"
            >
              <Sprout size={36} />
            </motion.div>
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-1 tracking-tight">Simulating {crop.name}</h2>
              <div className="h-6">
                <AnimatePresence mode="wait">
                  <motion.p 
                    key={Math.min(Math.floor(progress / 25), 3)}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-emerald-600 font-bold"
                  >
                    {[
                      "Phase 1: Seeds germinating in the soil...",
                      "Phase 2: Leaves and stems developing rapidly...",
                      "Phase 3: Preparing to fruit/flower...",
                      "Phase 4: Ready for optimal harvest!"
                    ][Math.min(Math.floor(progress / 25), 3)]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
            
            <div className="ml-auto text-right bg-white p-4 rounded-3xl border border-gray-100 shadow-sm hidden sm:block">
               <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Time Elapsed</p>
               <p className="text-2xl font-black text-gray-900">{Math.floor(progress * (crop.growthTimeline / 100))} <span className="text-sm text-gray-500">Days</span></p>
            </div>
          </header>

          <div className="space-y-8">
            {/* Main Progress Bar */}
            <div className="space-y-4">
              <div className="flex items-center justify-between font-extrabold text-gray-900">
                <span className="text-lg">Growth Phase Map</span>
                <span className="text-nature-600 bg-nature-50 px-3 py-1 rounded-full">{progress}%</span>
              </div>
              
              <div className="relative h-4 bg-gray-200/50 rounded-full shadow-inner p-1">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="absolute left-1 top-1 bottom-1 nature-gradient rounded-full"
                  style={{ maxWidth: 'calc(100% - 8px)' }}
                />
                
                <div className="absolute inset-0 flex justify-between items-center px-2">
                  {[0, 1, 2, 3].map((step) => (
                    <div 
                      key={step} 
                      className={`w-2.5 h-2.5 rounded-full z-10 transition-colors duration-500 ${
                        progress >= step * 33.3 ? 'bg-white shadow-[0_0_10px_rgba(255,255,255,1)]' : 'bg-gray-300'
                      }`} 
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest px-2">
                {['Seedling', 'Vegetative', 'Flowering', 'Harvest'].map((phase, index) => {
                  const isActive = progress >= index * 33.3;
                  return (
                    <span 
                      key={phase} 
                      className={`transition-colors duration-300 ${isActive ? 'text-gray-900' : 'text-gray-400'}`}
                      style={{ transform: index === 3 ? 'translateX(10%)' : 'none' }}
                    >
                      {phase}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Advanced Telemetry Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Moisture Graph */}
              <div className="bg-white p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Droplets size={20} className="text-blue-500" /> 
                    <span className="font-extrabold text-gray-900">Soil Moisture</span>
                  </div>
                  <span className="text-xl font-black text-blue-500">{Math.floor(moistureData[moistureData.length-1])}%</span>
                </div>
                <div className="flex-1 min-h-[100px] mt-2 group-hover:scale-[1.02] transition-transform origin-bottom">
                   <LineChart data={moistureData} color="#3b82f6" gradientId="moisture-grad" />
                </div>
                <p className="text-xs text-blue-500/80 font-bold tracking-tight uppercase text-center mt-3">Target optimal range: 45-65%</p>
              </div>

              {/* Sunlight Graph */}
              <div className="bg-white p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sun size={20} className="text-orange-500" /> 
                    <span className="font-extrabold text-gray-900">Sunlight Intake</span>
                  </div>
                  <span className="text-xl font-black text-orange-500">{Math.floor(sunlightData[sunlightData.length-1])}%</span>
                </div>
                <div className="flex-1 min-h-[100px] mt-2 group-hover:scale-[1.02] transition-transform origin-bottom">
                   <LineChart data={sunlightData} color="#f97316" gradientId="sun-grad" />
                </div>
                <p className="text-xs text-orange-500/80 font-bold tracking-tight uppercase text-center mt-3">Target daily intake: {crop.sunlight}</p>
              </div>

            </div>

            {/* Bottom Insight row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="md:col-span-1 bg-emerald-900 text-white p-6 rounded-[2rem] relative overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 opacity-10">
                    <Activity size={100} />
                  </div>
                  <p className="text-sm font-bold opacity-80 mb-2 uppercase tracking-widest">Plant Health Index</p>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-black">{Math.floor(healthScore)}</span>
                    <span className="text-lg font-bold opacity-70 mb-1">/ 100</span>
                  </div>
               </div>

               <div className="md:col-span-2 bg-[#fffbeb] border border-[#fef3c7] text-[#92400e] p-6 rounded-[2rem] flex items-center gap-4">
                 <div className="bg-[#fef3c7] p-4 rounded-xl shrink-0">
                   <AlertCircle size={32} className="text-[#b45309]" />
                 </div>
                 <div>
                   <h4 className="font-black text-lg mb-1">AI Recommendation</h4>
                   <p className="text-sm font-medium leading-relaxed opacity-90">Based on standard urban balcony micro-climates, {crop.name} runs a risk of dry-out during Phase 2. Consider adding an auto-drip system to maintain the projected {crop.baseYield}kg yield.</p>
                 </div>
               </div>
            </div>
          </div>

          {!isSimulating && progress === 100 ? (
            <div className="flex gap-4 mt-8">
              <button 
                onClick={onClose}
                className="flex-1 py-5 rounded-3xl font-extrabold text-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              >
                Close Panel
              </button>
              <button 
                onClick={generateReport}
                className="flex-[2] py-5 rounded-3xl font-extrabold text-xl bg-gray-900 text-white shadow-xl shadow-gray-300 hover:bg-black hover:-translate-y-1 active:scale-[0.98] transition-all"
              >
                Download Growth Report
              </button>
            </div>
          ) : (
            <button 
              disabled={true}
              className="w-full mt-8 py-5 rounded-3xl font-extrabold text-xl bg-gray-200 text-gray-400 cursor-not-allowed transition-all"
            >
              Processing Parameters...
            </button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SimulationModal;
