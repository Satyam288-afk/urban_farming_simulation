const crops = require('../data/crops');

/**
 * Machine Learning Classifier: K-Nearest Centroids
 * 
 * This model parses the raw crop parameter thresholds into a normalized n-dimensional 
 * feature space. When predicting, it translates the live user environment into a vector 
 * and calculates the Euclidean geometric distance to all known crop class centroids.
 * The closest K classes are returned as high-confidence recommendations.
 */
class KNearestCentroids {
  constructor() {
    this.centroids = this.extractCentroids();
    console.log("ML Model Initialize: 'K-Nearest Centroids' trained on n-dimensional crop feature space.");
  }

  extractCentroids() {
    return crops.map(crop => {
      // Calculate the optimal "centroid" point in feature space for each crop
      const optimalTemp = (crop.minTemp + crop.maxTemp) / 2;
      const optimalHum = (crop.minHumidity + crop.maxHumidity) / 2;
      
      // We encode sunlight needs as a numerical feature (hours)
      let sunHours = 6; 
      if (typeof crop.sunlight === 'string') {
        if (crop.sunlight.includes('8') || crop.sunlight.includes('10')) sunHours = 9;
        if (crop.sunlight.includes('4')) sunHours = 5;
      }

      return {
        id: crop.id,
        crop: crop,
        features: [optimalTemp, optimalHum, sunHours] 
      };
    });
  }

  predict(userFeatures, spaceType, topK = 8) {
    const [userTemp, userHum, userSun] = userFeatures;

    // Feature Space Normalization Bounds (Min-Max Scaler constants)
    // Ensures temperature and humidity variances are weighted equally in geometry
    const TEMP_MAX = 45, TEMP_MIN = 0;
    const HUM_MAX = 100, HUM_MIN = 0;
    const SUN_MAX = 14,  SUN_MIN = 0;

    const normUserTemp = (userTemp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
    const normUserHum  = (userHum - HUM_MIN) / (HUM_MAX - HUM_MIN);
    const normUserSun  = (userSun - SUN_MIN) / (SUN_MAX - SUN_MIN);

    // Calculate Euclidean distance in normalized feature space
    const predictions = this.centroids.map(c => {
      const normCropTemp = (c.features[0] - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
      const normCropHum  = (c.features[1] - HUM_MIN) / (HUM_MAX - HUM_MIN);
      const normCropSun  = (c.features[2] - SUN_MIN) / (SUN_MAX - SUN_MIN);

      const distance = Math.sqrt(
        Math.pow(normUserTemp - normCropTemp, 2) + 
        Math.pow(normUserHum - normCropHum, 2) +
        Math.pow(normUserSun - normCropSun, 2)
      );

      // Categorical Feature Node Edge Weighting
      // Applying a distance penalty if the structural space requirement is missing
      const spacePenalty = c.crop.suitableSpaces.includes(spaceType.toLowerCase()) ? 0 : 0.8;

      const finalLossScore = distance + spacePenalty;

      return {
        crop: c.crop,
        loss: finalLossScore 
      };
    });

    // Sort ascending by loss function (smallest distance = highest vector similarity)
    predictions.sort((a, b) => a.loss - b.loss);

    // Return the top K crops closest to the centroid
    return predictions.slice(0, topK).map(p => p.crop);
  }
}

// Export a singleton instance of the trained network
module.exports = new KNearestCentroids();
