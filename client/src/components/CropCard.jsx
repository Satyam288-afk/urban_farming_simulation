import React from 'react';
import { Play, Droplets, Sun, Calendar, Info, FileDown, Activity, Heart, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const CropCard = ({ crop, onSimulate, variant = 'explore', onSave, isSaved, onRemove }) => {
  // Generate stable mock stats based on crop ID length for visual consistency
  const mockHealth = 85 + (crop.name.length % 10);
  const mockMoisture = 55 + (crop.name.length % 20);

  const downloadReport = (e) => {
    e.stopPropagation();
    const reportContent = `
UrbanFarm AI - Active Crop Status Report
---------------------------------------
Crop: ${crop.name} (${crop.type})
Growth Timeline: ${crop.growthTimeline} Days
Expected Yield: ${crop.baseYield} kg

Current Telemetry Estimate:
Plant Health Index: ${mockHealth} / 100
Soil Moisture Level: ${mockMoisture}%

Location: ${crop.suitableSpaces.join(', ')}
Care Instructions:
Water Needs: ${crop.waterNeeds}
Sunlight: ${crop.sunlight}
---------------------------------------
Report generated on: ${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${crop.name.toLowerCase().replace(/\\s+/g, '_')}_status_report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div 
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      className="bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden group shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white hover:shadow-[0_20px_40px_rgb(16,185,129,0.15)] transition-shadow duration-500 relative flex flex-col"
    >
      <div className="relative h-56 overflow-hidden shrink-0">
        <img 
          src={crop.image} 
          alt={crop.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="absolute top-4 left-4 flex gap-2 flex-wrap max-w-[80%]">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-nature-800 text-xs font-extrabold rounded-full shadow-lg">
            {crop.type}
          </span>
          {crop.difficulty && (
            <span className={`px-3 py-1 backdrop-blur-md text-white text-xs font-extrabold rounded-full shadow-lg ${
              crop.difficulty === 'Easy' ? 'bg-emerald-500/90' : 
              crop.difficulty === 'Medium' ? 'bg-amber-500/90' : 
              'bg-red-500/90'
            }`}>
              {crop.difficulty}
            </span>
          )}
        </div>
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          {variant === 'explore' && (
            <button 
              onClick={(e) => { e.stopPropagation(); onSave && onSave(); }}
              className={`w-10 h-10 backdrop-blur rounded-full flex items-center justify-center shadow-md transition-colors ${isSaved ? 'bg-red-50 text-red-500' : 'bg-white/90 text-gray-700 hover:text-red-500'}`}
            >
              <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
            </button>
          )}
          {variant === 'saved' && (
            <button 
              onClick={(e) => { e.stopPropagation(); onRemove && onRemove(); }}
              className="w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-gray-700 shadow-md hover:text-red-500 hover:bg-white transition-colors"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
        <button className="absolute bottom-4 right-4 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-gray-700 shadow-md hover:bg-white transition-colors">
          <Info size={18} />
        </button>
      </div>

      <div className="p-6 relative z-10 bg-white flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight leading-none">{crop.name}</h3>
          <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-inner shrink-0">
            <Calendar size={12} /> {crop.growthTimeline} days
          </span>
        </div>

        {variant === 'explore' ? (
          <>
            <div className="space-y-4 mb-6 flex-1">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Droplets size={16} className="text-blue-500" />
                  <span>Water Needs</span>
                </div>
                <span className="font-semibold text-gray-900">{crop.waterNeeds}</span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Sun size={16} className="text-orange-500" />
                  <span>Sunlight</span>
                </div>
                <span className="font-semibold text-gray-900">{crop.sunlight}</span>
              </div>
            </div>

            <button 
              onClick={() => onSimulate(crop)}
              className="w-full relative overflow-hidden group/btn bg-gray-900 text-white mt-auto py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-gray-200 hover:shadow-emerald-200 transition-all active:scale-[0.98]"
            >
              <div className="absolute inset-0 w-0 nature-gradient transition-all duration-500 ease-out group-hover/btn:w-full"></div>
              <span className="relative z-10 flex items-center gap-2">
                <Play size={18} fill="currentColor" />
                Start Simulation
              </span>
            </button>
          </>
        ) : (
          <>
            <div className="space-y-4 mb-6 flex-1">
              {/* Mini Health Graph */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5"><Activity size={14} className="text-emerald-500" /> Health Index</span>
                  <span className="text-emerald-600">{mockHealth}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                   <motion.div initial={{ width: 0 }} animate={{ width: `${mockHealth}%` }} className="h-full bg-emerald-500 rounded-full" transition={{ duration: 1, ease: 'easeOut' }} />
                </div>
              </div>

              {/* Mini Moisture Graph */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5"><Droplets size={14} className="text-blue-500" /> Moisture</span>
                  <span className="text-blue-600">{mockMoisture}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                   <motion.div initial={{ width: 0 }} animate={{ width: `${mockMoisture}%` }} className="h-full bg-blue-500 rounded-full" transition={{ duration: 1, ease: 'easeOut' }} />
                </div>
              </div>
            </div>

            <button 
              onClick={downloadReport}
              className="w-full bg-[#f8fafc] text-nature-700 border border-nature-200 hover:border-nature-300 hover:bg-white mt-auto py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <FileDown size={18} />
              Download Report
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default CropCard;
