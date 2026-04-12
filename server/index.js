const express = require('express');
const cors = require('cors');
require('dotenv').config();

// ML Pipeline
const mlModel = require('./ml/model');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'UrbanFarm AI Backend is running' });
});

// All Crops Route
app.get('/api/crops', (req, res) => {
  const crops = require('./data/crops');
  res.json({ crops });
});

// ML-Powered Crop Recommendations Route
app.post('/api/recommendations', (req, res) => {
  const { temperature, humidity, spaceType, season } = req.body;
  
  // Default assumed sunlight hours if missing from user profile (approx 6)
  const defaultSunlight = 6;
  const userFeatures = [temperature, humidity, defaultSunlight];
  
  // Invoke K-Nearest Centroids prediction pipeline
  // Evaluates geometric distance of user environment node to all crop class centroids
  const recommended = mlModel.predict(userFeatures, spaceType || 'balcony', 8);

  res.json({ recommendations: recommended });
});

// Simulation Route
app.post('/api/simulate', (req, res) => {
  const { cropId, duration } = req.body;
  const crops = require('./data/crops');
  const crop = crops.find(c => c.id === cropId);

  if (!crop) {
    return res.status(404).json({ error: 'Crop not found' });
  }

  // Simulation logic: returns progress and estimated yield
  const yieldEstimation = (crop.baseYield * (Math.random() * 0.2 + 0.9)).toFixed(2);
  
  res.json({
    crop: crop.name,
    timeline: crop.growthTimeline, // days
    waterNeeds: crop.waterNeeds,
    sunlight: crop.sunlight,
    estimatedYield: `${yieldEstimation} kg per sq ft`
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
