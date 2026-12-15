import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';

import { environment } from '../environments/environments';
import { SolarSystemResponse } from '../models/planet-position';
// ==========================================
// MOON MODEL
// ==========================================

export interface MoonInfo {
  name: string;
  targetCode: string;
  parentCode: string;
  parentPlanet: string;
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

// ==========================================
// SOLAR SYSTEM API SERVICE
// ==========================================

@Injectable({
  providedIn: 'root'
})
export class SolarSystemApiService {

  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  // ========================================
  // GET ALL PLANET POSITIONS
  // ========================================

  getPlanetPositions(): Observable<SolarSystemResponse> {
    return this.http.get<SolarSystemResponse>(
      `${this.apiUrl}/solarsystem/positions`
    );
  }

  // ========================================
  // GET ALL MOONS
  // ========================================

  getAllMoons(): Observable<MoonInfo[]> {
    return this.http.get<MoonInfo[]>(
      `${this.apiUrl}/moons`
    );
  }

  // ========================================
  // GET MOONS BY PLANET
  // ========================================

  getMoonsByPlanet(planet: string): Observable<MoonInfo[]> {
  const url = `${this.apiUrl}/moons/planet/${encodeURIComponent(planet)}`;

  return this.http.get<MoonInfo[]>(url).pipe(
    timeout({ first: 30000 })
  );
}

  // ========================================
  // GET REAL MOON VECTORS FROM JPL
  // ========================================

  getMoonVectors(
  moon: string,
  utcDate?: string
): Observable<JplApiResponse> {

  let params = new HttpParams();

  if (utcDate) {
    params = params.set('utcDate', utcDate);
  }

  return this.http.get<JplApiResponse>(
    `${this.apiUrl}/moons/${encodeURIComponent(moon)}/vectors`,
    { params }
  ).pipe(
    timeout({ first: 30000 })
  );
}

  // ========================================
  // GET MOON ORBITAL ELEMENTS
  // ========================================

  getMoonElements(
    moon: string,
    utcDate?: string
  ): Observable<JplApiResponse> {

    let params = new HttpParams();

    if (utcDate) {
      params = params.set('utcDate', utcDate);
    }

    return this.http.get<JplApiResponse>(
      `${this.apiUrl}/moons/${encodeURIComponent(moon)}/elements`,
      { params }
    );
  }
}