
export interface PlanetPosition {
  name: string;
  epochUtc: string;

  xKm: number;
  yKm: number;
  zKm: number;

  velocityXKmPerSecond: number;
  velocityYKmPerSecond: number;
  velocityZKmPerSecond: number;

  xAu: number;
  yAu: number;
  zAu: number;

  sceneX: number;
  sceneY: number;
  sceneZ: number;
}

export interface SolarSystemResponse {
  coordinateSystem: string;
  distanceUnit: string;
  velocityUnit: string;

  epochUtc: string;
  totalPlanets: number;

  positions: PlanetPosition[];
}


export interface MoonStatistics {
  totalMoons: number;
  majorMoons: number;
}


// ==========================================
// MOON INFORMATION
// ==========================================

export interface MoonInfo {
  name: string;
  targetCode: string;
  parentCode: string;
  parentPlanet: string;
}

// ==========================================
// MOON POSITION
// ==========================================

export interface MoonPosition {
  name: string;
  parentPlanet: string;
  epochUtc: string;

  xKm: number;
  yKm: number;
  zKm: number;

  velocityXKmPerSecond: number;
  velocityYKmPerSecond: number;
  velocityZKmPerSecond: number;
}

// ==========================================
// JPL API RESPONSE
// ==========================================

export interface JplApiResponse {
  signature?: {
    source?: string;
    version?: string;
  };

  result?: string;
  error?: string;
}
