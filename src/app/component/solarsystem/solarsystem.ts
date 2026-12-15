
import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  PLATFORM_ID,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { Subscription } from 'rxjs';

import { SolarSystemApiService } from '../../service/solar-system-api';

import {
  PlanetPosition,
  MoonInfo,
  MoonPosition,
  JplApiResponse
} from '../../models/planet-position';

@Component({
  selector: 'app-solar-system',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './solarsystem.html',
  styleUrl: './solarsystem.css'
})
export class SolarSystemComponent implements AfterViewInit, OnDestroy {

  @ViewChild('solarCanvas', { static: true })
  canvasRef!: ElementRef<HTMLDivElement>;

  @ViewChild('canvasContainer', { static: true })
  canvasContainerRef!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private api = inject(SolarSystemApiService);
  private cdr = inject(ChangeDetectorRef);

  private subscriptions: Subscription[] = [];
  private moonListSubscription?: Subscription;
  private moonVectorSubscription?: Subscription;

  private moonListRequestId = 0;
  private moonVectorRequestId = 0;

  private renderer?: import('three').WebGLRenderer;
  private scene?: import('three').Scene;
  private camera?: import('three').PerspectiveCamera;

  private controls?: import(
    'three/addons/controls/OrbitControls.js'
  ).OrbitControls;

  private animationId = 0;
  private resizeObserver?: ResizeObserver;

  private planetMeshes = new Map<string, import('three').Mesh>();

  private raycaster?: import('three').Raycaster;
  private mouse?: import('three').Vector2;

  private cameraDestination?: import('three').Vector3;
  private targetDestination?: import('three').Vector3;

  private readonly SCENE_SCALE = 10;

  // =====================================
  // FULL SCREEN DATA
  // =====================================

  isFullscreen = false;

  private originalContainerStyle: string | null = null;
  private originalCanvasStyle: string | null = null;

  private readonly fullscreenChangeHandler = (): void => {

    const container = this.canvasContainerRef?.nativeElement;
    const canvas = this.canvasRef?.nativeElement;

    this.isFullscreen = document.fullscreenElement === container;

    if (this.isFullscreen) {

      if (container && canvas) {

        this.originalContainerStyle = container.getAttribute('style');
        this.originalCanvasStyle = canvas.getAttribute('style');

        Object.assign(container.style, {
          width: '100vw',
          height: '100vh',
          maxWidth: 'none',
          maxHeight: 'none',
          margin: '0',
          padding: '0',
          border: '0',
          borderRadius: '0',
          overflow: 'hidden',
          background: '#050816',
          position: 'relative'
        });

        Object.assign(canvas.style, {
          width: '100%',
          height: '100%',
          minHeight: '100%'
        });

      }

    } else {
      this.restoreFullscreenStyles();
    }

    this.cdr.detectChanges();

    requestAnimationFrame(() => {
      this.resizeScene();
    });

  };

  private restoreFullscreenStyles(): void {

    const container = this.canvasContainerRef?.nativeElement;
    const canvas = this.canvasRef?.nativeElement;

    if (container) {
      if (this.originalContainerStyle !== null) {
        container.setAttribute('style', this.originalContainerStyle);
      } else {
        container.removeAttribute('style');
      }
    }

    if (canvas) {
      if (this.originalCanvasStyle !== null) {
        canvas.setAttribute('style', this.originalCanvasStyle);
      } else {
        canvas.removeAttribute('style');
      }
    }

    this.originalContainerStyle = null;
    this.originalCanvasStyle = null;

  }

  // =====================================
  // PLANET DATA
  // =====================================

  positions: PlanetPosition[] = [];

  selectedPlanet = 'Earth';

  totalPlanets = 0;

  loading = true;

  isLive = false;

  errorMessage = '';

  lastUpdated = '';

  // =====================================
  // TOTAL KNOWN MOONS
  // =====================================

  // These are known moon counts, not the number
  // of moons returned by our selected-moon API list.

  readonly moonStatistics: Record<string, number> = {
    Mercury: 0,
    Venus: 0,
    Earth: 1,
    Mars: 2,
    Jupiter: 115,
    Saturn: 293,
    Uranus: 29,
    Neptune: 16
  };

  get totalMoons(): number {
    return this.moonStatistics[this.selectedPlanet] ?? 0;
  }

  // =====================================
  // MAJOR / API MOON DATA
  // =====================================

  moons: MoonInfo[] = [];

  moonPositions: MoonPosition[] = [];

  selectedMoon: MoonPosition | null = null;

  selectedMoonPosition: MoonPosition | null = null;

  loadingMoons = false;

  loadingMoonVector = false;

  moonLoading = false;

  moonError = '';

  // Number of moons returned by the backend API.
  // This is separate from total known moons.

  get majorMoons(): number {
    return this.moons.length;
  }

  get moonsLoading(): boolean {
    return this.loadingMoons;
  }

  get moonsError(): string {
    return this.moonError;
  }

  // =====================================
  // PLANET INFORMATION
  // =====================================

  selectedInfo: any = {
    name: 'Earth',
    description: 'Our home planet with liquid water.',
    color: '#2585ff',
    diameter: '12,756 km',
    distance: '149.6 million km',
    moons: '1',
    totalMoons: 1,
    majorMoons: 0,
    orbitalPeriod: '365.26 days'
  };

  planetInfo: Record<string, any> = {

    Mercury: {
      name: 'Mercury',
      description: 'The smallest planet and closest to the Sun.',
      color: '#a9a9a9',
      diameter: '4,879 km',
      distance: '57.9 million km',
      moons: '0',
      orbitalPeriod: '87.97 days'
    },

    Venus: {
      name: 'Venus',
      description: 'A hot planet with a dense atmosphere.',
      color: '#e8bd78',
      diameter: '12,104 km',
      distance: '108.2 million km',
      moons: '0',
      orbitalPeriod: '224.70 days'
    },

    Earth: {
      name: 'Earth',
      description: 'Our home planet with liquid water.',
      color: '#2585ff',
      diameter: '12,756 km',
      distance: '149.6 million km',
      moons: '1',
      orbitalPeriod: '365.26 days'
    },

    Mars: {
      name: 'Mars',
      description: 'The red planet.',
      color: '#e36b43',
      diameter: '6,792 km',
      distance: '227.9 million km',
      moons: '2',
      orbitalPeriod: '686.98 days'
    },

    Jupiter: {
      name: 'Jupiter',
      description: 'The largest planet in our Solar System.',
      color: '#d5a77c',
      diameter: '142,984 km',
      distance: '778.3 million km',
      moons: '115',
      orbitalPeriod: '4,332.59 days'
    },

    Saturn: {
      name: 'Saturn',
      description: 'A gas giant famous for its rings.',
      color: '#e6c88d',
      diameter: '120,536 km',
      distance: '1,426.7 million km',
      moons: '293',
      orbitalPeriod: '10,759.22 days'
    },

    Uranus: {
      name: 'Uranus',
      description: 'An ice giant with an extreme axial tilt.',
      color: '#8bd7df',
      diameter: '51,118 km',
      distance: '2,870.7 million km',
      moons: '29',
      orbitalPeriod: '30,688.5 days'
    },

    Neptune: {
      name: 'Neptune',
      description: 'A distant planet with powerful winds.',
      color: '#426ee8',
      diameter: '49,528 km',
      distance: '4,498.4 million km',
      moons: '16',
      orbitalPeriod: '60,182 days'
    }

  };

  // =====================================
  // SELECTED PLANET POSITION
  // =====================================

  get selectedPosition(): PlanetPosition | undefined {

    return this.positions.find(
      p => p.name.toLowerCase() === this.selectedPlanet.toLowerCase()
    );

  }

  get selectedPositionAu(): number | null {

    const p = this.selectedPosition;

    if (!p) return null;

    return Math.sqrt(
      p.xAu ** 2 +
      p.yAu ** 2 +
      p.zAu ** 2
    );

  }

  // =====================================
  // INITIALIZATION
  // =====================================

  async ngAfterViewInit(): Promise<void> {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    document.addEventListener(
      'fullscreenchange',
      this.fullscreenChangeHandler
    );

    try {

      await this.initializeScene();

      this.loadPositions();

    } catch (error) {

      console.error('Three.js initialization error:', error);

      this.errorMessage = 'Could not initialize the 3D Solar System.';

      this.loading = false;

      this.cdr.detectChanges();

    }

  }

  // =====================================
  // THREE.JS SCENE
  // =====================================

  private async initializeScene(): Promise<void> {

    const THREE = await import('three');

    const { OrbitControls } = await import(
      'three/addons/controls/OrbitControls.js'
    );

    const container = this.canvasRef.nativeElement;

    this.scene = new THREE.Scene();

    this.scene.background = new THREE.Color(0x050816);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.camera = new THREE.PerspectiveCamera(
      55,
      width / height,
      0.1,
      10000
    );

    this.camera.position.set(0, 350, 650);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    this.renderer.setSize(width, height);

    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(
      this.camera,
      this.renderer.domElement
    );

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;

    this.controls.enableZoom = true;
    this.controls.enablePan = true;

    this.controls.minDistance = 3;
    this.controls.maxDistance = 2000;

    this.controls.target.set(0, 0, 0);

    this.scene.add(
      new THREE.AmbientLight(0xffffff, 1.2)
    );

    const sunLight = new THREE.PointLight(
      0xffffff,
      2500,
      10000
    );

    sunLight.position.set(0, 0, 0);

    this.scene.add(sunLight);

    this.createSun(THREE);
    this.createStars(THREE);
    this.createOrbitRings(THREE);
    this.createPlanets(THREE);

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.renderer.domElement.addEventListener(
      'click',
      this.handleCanvasClick
    );

    this.resizeObserver = new ResizeObserver(() => {
      this.resizeScene();
    });

    this.resizeObserver.observe(container);

    this.animate();

  }

  // =====================================
  // FULL SCREEN TOGGLE
  // =====================================

  async toggleFullscreen(): Promise<void> {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const container = this.canvasContainerRef.nativeElement;

    try {

      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      }

    } catch (error) {

      console.error('Fullscreen error:', error);

    }

  }

  // =====================================
  // SUN
  // =====================================

  private createSun(THREE: typeof import('three')): void {

    const geometry = new THREE.SphereGeometry(1.8, 64, 64);

    const material = new THREE.MeshBasicMaterial({
      color: 0xffb52e
    });

    const sun = new THREE.Mesh(geometry, material);

    sun.name = 'Sun';

    this.scene!.add(sun);

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 48, 48),
      new THREE.MeshBasicMaterial({
        color: 0xff8c1a,
        transparent: true,
        opacity: 0.13,
        side: THREE.BackSide,
        depthWrite: false
      })
    );

    this.scene!.add(glow);

  }

  // =====================================
  // STARS
  // =====================================

  private createStars(THREE: typeof import('three')): void {

    const count = 6000;

    const points: number[] = [];

    for (let i = 0; i < count; i++) {

      points.push(
        (Math.random() - 0.5) * 3000,
        (Math.random() - 0.5) * 3000,
        (Math.random() - 0.5) * 3000
      );

    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(points, 3)
    );

    const stars = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.8,
        sizeAttenuation: true
      })
    );

    this.scene!.add(stars);

  }

  // =====================================
  // ORBIT RINGS
  // =====================================

  private createOrbitRings(THREE: typeof import('three')): void {

    const orbits = [
      { name: 'Mercury', radius: 0.387, eccentricity: 0.206, color: 0xb8b8c8, tilt: 0.02 },
      { name: 'Venus', radius: 0.723, eccentricity: 0.007, color: 0xe8bd78, tilt: 0.035 },
      { name: 'Earth', radius: 1.000, eccentricity: 0.017, color: 0x2585ff, tilt: 0.015 },
      { name: 'Mars', radius: 1.524, eccentricity: 0.093, color: 0xff755c, tilt: 0.045 },
      { name: 'Jupiter', radius: 5.203, eccentricity: 0.049, color: 0xe5b58d, tilt: 0.025 },
      { name: 'Saturn', radius: 9.537, eccentricity: 0.057, color: 0xe6ce9b, tilt: 0.055 },
      { name: 'Uranus', radius: 19.191, eccentricity: 0.046, color: 0x8bd7df, tilt: 0.035 },
      { name: 'Neptune', radius: 30.069, eccentricity: 0.011, color: 0x527eff, tilt: 0.02 }
    ];

    for (const orbit of orbits) {

      const a = orbit.radius * this.SCENE_SCALE;
      const b = a * Math.sqrt(1 - orbit.eccentricity ** 2);

      const points: import('three').Vector3[] = [];

      const segments = 512;

      for (let i = 0; i <= segments; i++) {

        const angle = (i / segments) * Math.PI * 2;

        const x = a * (Math.cos(angle) - orbit.eccentricity);
        const z = b * Math.sin(angle);

        points.push(new THREE.Vector3(x, 0, z));

      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);

      const glow = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: orbit.color,
          transparent: true,
          opacity: 0.13,
          depthWrite: false
        })
      );

      glow.name = `${orbit.name} Orbit Glow`;
      glow.scale.set(1.012, 1, 1.012);
      glow.rotation.z = orbit.tilt;

      this.scene!.add(glow);

      const mainLine = new THREE.Line(
        geometry.clone(),
        new THREE.LineBasicMaterial({
          color: orbit.color,
          transparent: true,
          opacity: 0.65,
          depthWrite: false
        })
      );

      mainLine.name = `${orbit.name} Orbit`;
      mainLine.rotation.z = orbit.tilt;

      this.scene!.add(mainLine);

    }

  }

  // =====================================
  // PLANETS
  // =====================================

  private createPlanets(THREE: typeof import('three')): void {

    const planets = [
      { name: 'Mercury', radius: 0.16, color: 0xa9a9a9 },
      { name: 'Venus', radius: 0.25, color: 0xe8bd78 },
      { name: 'Earth', radius: 0.27, color: 0x2585ff },
      { name: 'Mars', radius: 0.20, color: 0xe36b43 },
      { name: 'Jupiter', radius: 0.75, color: 0xd5a77c },
      { name: 'Saturn', radius: 0.65, color: 0xe6c88d },
      { name: 'Uranus', radius: 0.45, color: 0x8bd7df },
      { name: 'Neptune', radius: 0.43, color: 0x426ee8 }
    ];

    for (const planet of planets) {

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(planet.radius, 48, 48),
        new THREE.MeshStandardMaterial({
          color: planet.color,
          roughness: 0.85,
          metalness: 0.02
        })
      );

      mesh.name = planet.name;
      mesh.userData['planetName'] = planet.name;

      this.scene!.add(mesh);

      this.planetMeshes.set(planet.name, mesh);

      if (planet.name === 'Saturn') {

        const rings = new THREE.Mesh(
          new THREE.RingGeometry(0.9, 1.5, 128),
          new THREE.MeshBasicMaterial({
            color: 0xc8ad82,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
          })
        );

        rings.rotation.x = Math.PI / 2.5;

        mesh.add(rings);

      }

    }

  }

  // =====================================
  // LOAD REAL PLANET POSITIONS
  // =====================================

  loadPositions(): void {

    this.loading = true;
    this.errorMessage = '';

    const sub = this.api.getPlanetPositions().subscribe({

      next: response => {

        this.positions = response.positions || [];

        this.totalPlanets = this.positions.length;

        this.lastUpdated = response.epochUtc
          ? new Date(response.epochUtc).toLocaleString()
          : new Date().toLocaleString();

        this.isLive = this.positions.length === 8;

        this.updatePlanetPositions();

        this.loading = false;

        this.cdr.detectChanges();

        this.loadMoonsForPlanet(this.selectedPlanet);

      },

      error: error => {

        console.error('Planet API error:', error);

        this.errorMessage =
          'Could not load NASA/JPL positions. Check backend and API connection.';

        this.isLive = false;
        this.loading = false;

        this.cdr.detectChanges();

      }

    });

    this.subscriptions.push(sub);

  }

  // =====================================
  // UPDATE PLANET POSITIONS
  // =====================================

  private updatePlanetPositions(): void {

    for (const position of this.positions) {

      const mesh = this.planetMeshes.get(position.name);

      if (!mesh) continue;

      mesh.position.set(
        position.xAu * this.SCENE_SCALE,
        position.yAu * this.SCENE_SCALE,
        position.zAu * this.SCENE_SCALE
      );

    }

  }

  // =====================================
  // SELECT PLANET
  // =====================================

  selectPlanet(name: string): void {

    this.selectedPlanet = name;

    this.selectedInfo = {
      ...this.planetInfo[name],
      moons: String(this.moonStatistics[name] ?? 0),
      totalMoons: this.moonStatistics[name] ?? 0,
      majorMoons: 0
    };

    this.cdr.detectChanges();

    this.loadMoonsForPlanet(name);

    const mesh = this.planetMeshes.get(name);

    if (!mesh || !this.camera || !this.controls) {
      return;
    }

    const target = mesh.position.clone();

    const direction = this.camera.position
      .clone()
      .sub(target);

    if (direction.lengthSq() < 0.0001) {
      direction.set(0, 0.5, 1);
    }

    direction.normalize();

    const zoomDistances: Record<string, number> = {
      Mercury: 8,
      Venus: 9,
      Earth: 9,
      Mars: 8,
      Jupiter: 16,
      Saturn: 15,
      Uranus: 12,
      Neptune: 12
    };

    const zoomDistance = zoomDistances[name] ?? 10;

    this.targetDestination = target.clone();

    this.cameraDestination = target.clone().add(
      direction.multiplyScalar(zoomDistance)
    );

  }

  // =====================================
  // LOAD MOONS
  // =====================================

  loadMoonsForPlanet(planet: string): void {

    this.moonListSubscription?.unsubscribe();

    const requestId = ++this.moonListRequestId;

    this.moonVectorSubscription?.unsubscribe();

    this.moonVectorRequestId++;

    this.loadingMoons = true;
    this.loadingMoonVector = false;
    this.moonLoading = false;

    this.moonError = '';

    this.moons = [];
    this.moonPositions = [];

    this.selectedMoon = null;
    this.selectedMoonPosition = null;

    this.selectedInfo = {
      ...this.planetInfo[planet],
      moons: String(this.moonStatistics[planet] ?? 0),
      totalMoons: this.moonStatistics[planet] ?? 0,
      majorMoons: 0
    };

    this.cdr.detectChanges();

    console.log('Loading moons for:', planet);

    this.moonListSubscription =
      this.api.getMoonsByPlanet(planet).subscribe({

        next: (response: any) => {

          if (
            requestId !== this.moonListRequestId ||
            this.selectedPlanet !== planet
          ) {
            return;
          }

          const moonArray: any[] = Array.isArray(response)
            ? response
            : Array.isArray(response?.moons)
              ? response.moons
              : Array.isArray(response?.data)
                ? response.data
                : [];

          this.moons = moonArray
            .map((item: any) => ({
              ...item,

              name:
                item.name ??
                item.moonName ??
                item.Name,

              targetCode:
                item.targetCode ??
                item.TargetCode ??
                '',

              parentCode:
                item.parentCode ??
                item.ParentCode ??
                '',

              parentPlanet: planet
            }))
            .filter((item: any) => !!item.name);

          const total = this.moonStatistics[planet] ?? 0;

          this.selectedInfo = {
            ...this.planetInfo[planet],
            moons: String(total),
            totalMoons: total,
            majorMoons: this.moons.length
          };

          this.loadingMoons = false;

          // Mercury and Venus normally have zero moons.
          // Do not show an API error for those planets.

          if (this.moons.length === 0 && total > 0) {
            this.moonError =
              'No selected moon data returned for this planet.';
          }

          console.log(
            `${planet} moons loaded successfully:`,
            this.moons
          );

          this.cdr.detectChanges();

        },

        error: (error) => {

          if (
            requestId !== this.moonListRequestId ||
            this.selectedPlanet !== planet
          ) {
            return;
          }

          console.error('Moon API error:', error);

          this.loadingMoons = false;

          this.moonError =
            error.name === 'TimeoutError'
              ? 'Moon API request timed out. Please try again.'
              : 'Could not load moons. Check backend API connection.';

          this.cdr.detectChanges();

        }

      });

  }

  // =====================================
  // SELECT MOON
  // =====================================

  selectMoon(moon: MoonInfo): void {

    if (
      moon.parentPlanet.toLowerCase() !==
      this.selectedPlanet.toLowerCase()
    ) {
      return;
    }

    this.moonVectorSubscription?.unsubscribe();

    const requestId = ++this.moonVectorRequestId;

    this.loadingMoonVector = true;
    this.moonLoading = true;

    this.moonError = '';

    this.selectedMoon = null;
    this.selectedMoonPosition = null;

    this.moonPositions = [];

    this.cdr.detectChanges();

    console.log('Loading JPL vectors for:', moon.name);

    this.moonVectorSubscription =
      this.api.getMoonVectors(moon.name).subscribe({

        next: (response) => {

          if (
            requestId !== this.moonVectorRequestId ||
            this.selectedPlanet.toLowerCase() !==
            moon.parentPlanet.toLowerCase()
          ) {
            return;
          }

          try {

            const position = this.parseMoonVector(
              response,
              moon
            );

            this.selectedMoon = position;
            this.selectedMoonPosition = position;

            this.moonPositions = [position];

            console.log('Moon vector loaded:', position);

          } catch (error) {

            console.error('Moon parsing error:', error);

            this.moonError =
              'JPL returned data, but its vector could not be parsed.';

          } finally {

            this.loadingMoonVector = false;
            this.moonLoading = false;

            this.cdr.detectChanges();

          }

        },

        error: (error) => {

          if (requestId !== this.moonVectorRequestId) {
            return;
          }

          console.error('JPL Moon API error:', error);

          this.moonError =
            error.name === 'TimeoutError'
              ? 'JPL request timed out. Please try again.'
              : 'Could not retrieve moon vectors from NASA/JPL.';

          this.loadingMoonVector = false;
          this.moonLoading = false;

          this.cdr.detectChanges();

        }

      });

  }

  // =====================================
  // PARSE NASA/JPL HORIZONS RESULT
  // =====================================

  private parseMoonVector(
    response: JplApiResponse,
    moon: MoonInfo
  ): MoonPosition {

    if (response.error) {
      throw new Error(response.error);
    }

    const result = response.result || '';

    if (!result) {
      throw new Error('Empty JPL response');
    }

    const soe = result.match(
      /\$\$SOE([\s\S]*?)\$\$EOE/
    );

    if (!soe) {
      throw new Error('JPL vector data markers not found');
    }

    const data = soe[1];

    const getNumber = (key: string): number => {

      const regex = new RegExp(
        `\\b${key}\\s*=\\s*([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[EeDd][+-]?\\d+)?)`,
        'i'
      );

      const match = data.match(regex);

      if (!match) {
        throw new Error('Missing JPL coordinate: ' + key);
      }

      const value = Number(
        match[1].replace(/[Dd]/g, 'E')
      );

      if (!Number.isFinite(value)) {
        throw new Error('Invalid coordinate: ' + key);
      }

      return value;

    };

    const dateMatch = data.match(
      /\d{4}-[A-Za-z]{3}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?/
    );

    return {

      name: moon.name,

      parentPlanet: moon.parentPlanet,

      epochUtc: dateMatch?.[0] || 'JPL epoch unavailable',

      xKm: getNumber('X'),

      yKm: getNumber('Y'),

      zKm: getNumber('Z'),

      velocityXKmPerSecond: getNumber('VX'),

      velocityYKmPerSecond: getNumber('VY'),

      velocityZKmPerSecond: getNumber('VZ')

    };

  }

  // =====================================
  // CANVAS CLICK
  // =====================================

  private handleCanvasClick = (event: MouseEvent): void => {

    if (
      !this.camera ||
      !this.raycaster ||
      !this.mouse ||
      !this.renderer
    ) {
      return;
    }

    const canvas = this.renderer.domElement;

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) {
      return;
    }

    this.mouse.x =
      ((event.clientX - rect.left) / rect.width) * 2 - 1;

    this.mouse.y =
      -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(
      this.mouse,
      this.camera
    );

    const intersections = this.raycaster.intersectObjects(
      Array.from(this.planetMeshes.values()),
      true
    );

    if (!intersections.length) return;

    let object: any = intersections[0].object;

    while (
      object &&
      !object.userData['planetName']
    ) {
      object = object.parent;
    }

    const name = object?.userData['planetName'];

    if (name) {
      this.selectPlanet(name);
    }

  };

  // =====================================
  // RESIZE
  // =====================================

  private resizeScene(): void {

    if (!this.renderer || !this.camera) return;

    const container = this.canvasRef.nativeElement;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    this.camera.aspect = width / height;

    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);

  }

  // =====================================
  // ANIMATION
  // =====================================

  private animate = (): void => {

    this.animationId = requestAnimationFrame(
      this.animate
    );

    if (
      this.camera &&
      this.controls &&
      this.cameraDestination &&
      this.targetDestination
    ) {

      this.camera.position.lerp(
        this.cameraDestination,
        0.075
      );

      this.controls.target.lerp(
        this.targetDestination,
        0.075
      );

      if (
        this.camera.position.distanceTo(this.cameraDestination) < 0.03 &&
        this.controls.target.distanceTo(this.targetDestination) < 0.03
      ) {

        this.camera.position.copy(this.cameraDestination);

        this.controls.target.copy(this.targetDestination);

        this.cameraDestination = undefined;

        this.targetDestination = undefined;

      }

    }

    this.controls?.update();

    if (this.renderer && this.scene && this.camera) {

      this.renderer.render(
        this.scene,
        this.camera
      );

    }

  };

  // =====================================
  // CLEANUP
  // =====================================

  ngOnDestroy(): void {

    this.moonListRequestId++;
    this.moonVectorRequestId++;

    this.moonListSubscription?.unsubscribe();

    this.moonVectorSubscription?.unsubscribe();

    this.subscriptions.forEach(
      sub => sub.unsubscribe()
    );

    cancelAnimationFrame(this.animationId);

    this.resizeObserver?.disconnect();

    document.removeEventListener(
      'fullscreenchange',
      this.fullscreenChangeHandler
    );

    if (document.fullscreenElement === this.canvasContainerRef?.nativeElement) {

      document.exitFullscreen().catch(error => {
        console.error('Fullscreen cleanup error:', error);
      });

    }

    if (this.renderer) {

      this.renderer.domElement.removeEventListener(
        'click',
        this.handleCanvasClick
      );

      this.renderer.dispose();

      this.renderer.domElement.remove();

    }

    this.controls?.dispose();

    this.scene?.traverse((object: any) => {

      object.geometry?.dispose();

      if (Array.isArray(object.material)) {

        object.material.forEach(
          (material: any) => material.dispose()
        );

      } else {

        object.material?.dispose();

      }

    });

    this.planetMeshes.clear();

  }

}
