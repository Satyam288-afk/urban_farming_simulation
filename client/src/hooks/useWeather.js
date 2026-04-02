import { useState, useEffect } from 'react';
import axios from 'axios';

// Helper function to map WMO weather codes to a condition label and an icon reference
const getWeatherInfo = (code) => {
  if (code === 0) return { condition: 'Clear Sky', icon: '01d' };
  if (code >= 1 && code <= 3) return { condition: 'Partly Cloudy', icon: '02d' };
  if (code === 45 || code === 48) return { condition: 'Fog', icon: '50d' };
  if ((code >= 51 && code <= 55) || (code >= 56 && code <= 57)) return { condition: 'Drizzle', icon: '09d' };
  if ((code >= 61 && code <= 65) || (code >= 66 && code <= 67)) return { condition: 'Rain', icon: '10d' };
  if (code >= 71 && code <= 77) return { condition: 'Snow', icon: '13d' };
  if (code >= 80 && code <= 82) return { condition: 'Rain Showers', icon: '09d' };
  if (code >= 85 && code <= 86) return { condition: 'Snow Showers', icon: '13d' };
  if (code >= 95) return { condition: 'Thunderstorm', icon: '11d' };
  return { condition: 'Unknown', icon: '01d' };
};

export const useWeather = (lat, lon) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!lat || !lon) return;

    const fetchWeather = async () => {
      setLoading(true);
      try {
        // 1. Fetch free weather from Open-Meteo
        const weatherRes = await axios.get(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relative_humidity_2m`
        );
        
        // 2. Fetch reverse geocoding to get city name (free tier, no key required)
        const geoRes = await axios.get(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );

        const currentData = weatherRes.data.current_weather;
        const info = getWeatherInfo(currentData.weathercode);
        
        // Find current humidity by matching the time
        const timeIndex = weatherRes.data.hourly.time.indexOf(currentData.time);
        const currentHumidity = timeIndex !== -1 ? weatherRes.data.hourly.relative_humidity_2m[timeIndex] : 50;

        setWeather({
          temp: currentData.temperature,
          humidity: currentHumidity,
          city: geoRes.data.city || geoRes.data.locality || 'Unknown City',
          condition: info.condition,
          icon: info.icon,
          windSpeed: currentData.windspeed
        });
        setError(null);
      } catch (err) {
        setError('Failed to fetch weather data for your location.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lon]);

  return { weather, loading, error };
};
