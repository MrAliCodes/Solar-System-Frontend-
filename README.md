# 🌌 ASTRA SPACE — Interactive 3D Solar System

**ASTRA SPACE** is an interactive 3D Solar System exploration application developed using Angular, Three.js, and ASP.NET Core Web API. It provides an immersive space experience where users can explore planets, observe orbital movements, discover moons, and view astronomical data powered by NASA JPL Horizons API.

The project combines real astronomical data with interactive 3D visualization to make exploring our Solar System more engaging and educational.

---

## ☀️ Solar System Exploration

Explore the Solar System through an interactive 3D environment featuring the Sun and all eight major planets.

- Mercury
- Venus
- Earth
- Mars
- Jupiter
- Saturn
- Uranus
- Neptune

Each planet can be selected to explore its information and astronomical data.

## 🪐 Planet Features

- Interactive planet selection.
- Individual planet information.
- Planetary orbital visualization.
- Dynamic planetary position data.
- Visual exploration of all eight planets.
- Planet-specific astronomical information.
- Animated 3D Solar System environment.

## 🌙 Moon Exploration

Explore natural satellites associated with different planets.

- Display moon information for supported planets.
- Dynamically load moon data when a planet is selected.
- View moon names and available astronomical information.
- Retrieve moon position information through the backend.
- Explore the relationship between planets and their natural satellites.
- Dedicated moon information display.
- Dynamic loading of moon data based on the selected planet.

**Earth's Moon:** Selecting Earth provides access to its associated moon information and available position data.

## 🌍 3D Orbital Visualization

The application provides an interactive 3D environment for exploring planetary orbits.

- Three-dimensional planetary representation.
- Orbital paths around the Sun.
- Planet selection and exploration.
- Interactive space environment.
- Planetary movement visualization.
- Dynamic rendering using Three.js.

## 🛰️ Real Astronomical Data

The application integrates with the **NASA JPL Horizons System API** to retrieve astronomical information.

The backend communicates with NASA JPL Horizons and processes the returned data for the Angular frontend.

Data capabilities include:

- Planetary positions.
- Astronomical coordinates.
- Moon position information where supported.
- Time-based astronomical calculations.
- Dynamic astronomical data retrieval.

## ⚙️ Backend Architecture

The backend is developed using **ASP.NET Core Web API** and C#.

### Backend Responsibilities

- Communicates with NASA JPL Horizons API.
- Retrieves planetary astronomical data.
- Processes API responses.
- Provides planet position information to the frontend.
- Retrieves moon-related information.
- Handles moon position data.
- Provides REST API endpoints for Angular.
- Uses structured models for astronomical responses.
- Handles HTTP requests through HttpClient.
- Uses JSON serialization and deserialization.

### Backend Technologies

- ASP.NET Core Web API
- C#
- HttpClient
- RESTful APIs
- System.Text.Json
- JSON Data Processing
- Service-Based Architecture

## 💻 Frontend Technologies

The frontend is developed using Angular with a modern interactive interface.

### Technologies

- Angular
- TypeScript
- Three.js
- HTML5
- CSS3
- RxJS
- Angular Services
- REST API Integration

### Frontend Capabilities

- Interactive 3D rendering.
- Planet selection.
- Moon information display.
- Dynamic API data integration.
- Orbital visualization.
- Responsive interface.
- Loading and data management.

## 🔗 API Integration

**NASA JPL Horizons System**

Official data source:

https://ssd.jpl.nasa.gov/horizons/

The application uses the backend as an intermediary between the NASA astronomical data service and the Angular frontend.

## 🎯 Project Objectives

ASTRA SPACE aims to:

- Make Solar System exploration interactive.
- Present astronomical information in an understandable way.
- Demonstrate 3D visualization using Three.js.
- Integrate real astronomical data into a web application.
- Explore planetary positions and natural satellites.
- Combine Angular frontend development with ASP.NET Core backend architecture.

## 🚀 Future Enhancements

- More detailed moon visualization.
- Enhanced planetary animations.
- Additional astronomical information.
- Improved orbital simulation.
- More interactive space exploration features.

## 👨‍💻 Developer

**Ali Shah**

Full Stack Developer

Technologies: Angular | TypeScript | Three.js | ASP.NET Core | C#

GitHub: [@MrAliCodes](https://github.com/MrAliCodes)

---

⭐ **ASTRA SPACE — Explore the Universe, One Planet at a Time.**
