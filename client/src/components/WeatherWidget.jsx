import React from 'react';
import { Cloud, Sun, Droplets, Wind, MapPin } from 'lucide-react';

const WeatherWidget = ({ weather, loading, error }) => {
  if (loading) return <div className="glass-card p-6 animate-pulse bg-gray-100 rounded-2xl h-40"></div>;
  if (error) return <div className="glass-card p-6 text-red-500 rounded-2xl">Error loading weather</div>;
  if (!weather) return null;

  return (
    <div className="glass-card p-8 rounded-[2rem] relative overflow-hidden group shadow-xl">
      <div className="absolute top-0 right-0 nature-gradient w-48 h-48 blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity translate-x-10 -translate-y-10"></div>
      <div className="absolute bottom-0 left-0 bg-blue-400 w-32 h-32 blur-[60px] opacity-10 group-hover:opacity-20 transition-opacity -translate-x-10 translate-y-10"></div>
      
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div className="flex items-center gap-2 text-gray-800 font-bold bg-white/50 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-white/60">
          <MapPin size={18} className="text-nature-600" />
          <span>{weather.city || 'Your Location'}</span>
        </div>
        <span className="text-xs bg-nature-500 text-white px-4 py-2 rounded-full font-bold shadow-md shadow-emerald-200 uppercase tracking-widest">
          Live Updates
        </span>
      </div>

      <div className="relative z-10 flex items-end gap-6 mb-8">
        <h2 className="text-7xl font-extrabold text-gray-900 tracking-tighter drop-shadow-sm">{Math.round(weather.temp)}°</h2>
        <div className="mb-3">
          <p className="text-lg font-bold text-gray-800 capitalize">{weather.condition}</p>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Wind: {weather.windSpeed} km/h</p>
        </div>
        <img 
          src={`http://openweathermap.org/img/wn/${weather.icon}@4x.png`} 
          alt={weather.condition} 
          className="w-24 h-24 ml-auto drop-shadow-lg"
        />
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-6">
        <div className="bg-white/60 backdrop-blur-lg p-5 rounded-3xl border border-white/80 shadow-sm flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div className="p-3 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-200">
            <Droplets size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Humidity</p>
            <p className="text-xl font-extrabold text-gray-900">{weather.humidity}%</p>
          </div>
        </div>
        
        <div className="bg-white/60 backdrop-blur-lg p-5 rounded-3xl border border-white/80 shadow-sm flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div className="p-3 bg-nature-500 rounded-2xl text-white shadow-lg shadow-emerald-200">
            <Sun size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">UV Index</p>
            <p className="text-xl font-extrabold text-gray-900">Moderate</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
