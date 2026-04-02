# UrbanFarm AI — Professional Urban Farming Simulation

UrbanFarm AI is a sophisticated platform designed for urban gardeners to optimize their small-space farming through real-time data and simulation.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18 or higher)
- Firebase Account (for Auth and Firestore)
- OpenWeatherMap API Key

### 2. Environment Setup
Create a `.env` file in the root directory (using `.env.example` as a template) and add your keys:
- `WEATHER_API_KEY`: From OpenWeatherMap
- `VITE_FIREBASE_*`: From Firebase Console settings
- `VITE_OPENWEATHER_API_KEY`: Same as backend weather key (used for client-side fetching)

### 3. Installation
Install dependencies for the root, client, and server:
```bash
npm install
cd server && npm install
cd ../client && npm install
```

### 4. Running the App
Run both client and server concurrently from the root:
```bash
npm run dev
```

The app will be available at:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5001`

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide React
- **Backend**: Node.js, Express
- **Database**: Firebase Firestore
- **Auth**: Firebase Authentication
- **APIs**: Geolocation, OpenWeatherMap

## ✨ Features
- **Intelligent Recommendations**: High-accuracy crop suggestions based on your local temperature, humidity, and available space.
- **Growth Simulation**: Visualized growth timelines with progress bars and yield estimations.
- **Premium UI**: Minimalist, high-performance design with smooth animations.
- **Pest & Weather Alerts**: Integrated alerts to keep your plants healthy.

---
*Built with ❤️ for Urban Farmers.*
