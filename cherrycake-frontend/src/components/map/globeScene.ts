import type { MutableRefObject } from 'react';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferGeometry,
  Clock,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  QuadraticBezierCurve3,
  RingGeometry,
  Scene,
  ShapeUtils,
  SphereGeometry,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  CORRIDOR_CONNECTIONS,
  HUBS,
  type GlobeControlsState,
  type Hub,
  type ProjectedHubPosition,
} from './hubsData';

const GLOBE_RADIUS = 80;

type RingCoordinates = Array<[number, number]>;
type PolygonCoordinates = RingCoordinates[];
type MultiPolygonCoordinates = PolygonCoordinates[];
type CountryBoundaryGeometry = PolygonCoordinates | MultiPolygonCoordinates;

interface MountGlobeSceneOptions {
  container: HTMLDivElement;
  controlsRef: MutableRefObject<GlobeControlsState>;
  onDisableAutoRotate: () => void;
  onProjectPositions: (positions: Record<string, ProjectedHubPosition>) => void;
}

export function latLngToVector3(lat: number, lng: number, radius: number): Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new Vector3(x, y, z);
}

function subdivideSpherical(
  v0: Vector3,
  v1: Vector3,
  v2: Vector3,
  radius: number,
  maxEdgeSq = 16,
  depth = 0,
): Vector3[] {
  if (depth >= 3) return [v0, v1, v2];
  const d01 = v0.distanceToSquared(v1);
  const d12 = v1.distanceToSquared(v2);
  const d20 = v2.distanceToSquared(v0);
  if (d01 > maxEdgeSq || d12 > maxEdgeSq || d20 > maxEdgeSq) {
    const m01 = v0.clone().add(v1).multiplyScalar(0.5).normalize().multiplyScalar(radius);
    const m12 = v1.clone().add(v2).multiplyScalar(0.5).normalize().multiplyScalar(radius);
    const m20 = v2.clone().add(v0).multiplyScalar(0.5).normalize().multiplyScalar(radius);
    return [
      ...subdivideSpherical(v0, m01, m20, radius, maxEdgeSq, depth + 1),
      ...subdivideSpherical(v1, m12, m01, radius, maxEdgeSq, depth + 1),
      ...subdivideSpherical(v2, m20, m12, radius, maxEdgeSq, depth + 1),
      ...subdivideSpherical(m01, m12, m20, radius, maxEdgeSq, depth + 1),
    ];
  }
  return [v0, v1, v2];
}

function isMultiPolygon(coords: CountryBoundaryGeometry): coords is MultiPolygonCoordinates {
  return Array.isArray(coords[0]?.[0]?.[0]);
}

function buildCountryOverlays(
  boundaries: Record<string, CountryBoundaryGeometry>,
  countryFillsGroup: Group,
  countryLinesGroup: Group,
) {
  const fillRadius = GLOBE_RADIUS * 1.003;
  const lineRadius = GLOBE_RADIUS * 1.005;

  const drawCountryBoundary = (coordsArray: CountryBoundaryGeometry, colorHex: string) => {
    const lineMat = new LineBasicMaterial({
      color: colorHex,
      linewidth: 2.5,
      transparent: false,
      opacity: 1.0,
    });

    const fillMat = new MeshBasicMaterial({
      color: colorHex,
      side: DoubleSide,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const processRing = (ring: RingCoordinates) => {
      if (!ring || ring.length < 3) return;

      const points = ring.map(([lng, lat]) => latLngToVector3(lat, lng, lineRadius));
      if (points.length > 2) {
        const geo = new BufferGeometry().setFromPoints(points);
        countryLinesGroup.add(new Line(geo, lineMat));
      }

      try {
        const pts2D = ring.map(([lng, lat]) => new Vector2(lng, lat));
        const faces = ShapeUtils.triangulateShape(pts2D, []);
        if (faces && faces.length > 0) {
          const v3DList = ring.map(([lng, lat]) => latLngToVector3(lat, lng, fillRadius));
          const positions: number[] = [];
          for (const [i0, i1, i2] of faces) {
            const v0 = v3DList[i0];
            const v1 = v3DList[i1];
            const v2 = v3DList[i2];
            if (v0 && v1 && v2) {
              for (const vertex of subdivideSpherical(v0, v1, v2, fillRadius, 16, 0)) {
                positions.push(vertex.x, vertex.y, vertex.z);
              }
            }
          }
          if (positions.length > 0) {
            const fillGeo = new BufferGeometry();
            fillGeo.setAttribute('position', new Float32BufferAttribute(positions, 3));
            fillGeo.computeVertexNormals();
            countryFillsGroup.add(new Mesh(fillGeo, fillMat));
          }
        }
      } catch {
        // Non-manifold coastal ring fallback: outline remains visible.
      }
    };

    if (isMultiPolygon(coordsArray)) {
      coordsArray.forEach((poly) => poly.forEach((ring) => processRing(ring)));
    } else {
      coordsArray.forEach((ring) => processRing(ring));
    }
  };

  HUBS.forEach((hub) => {
    const rawCoords = boundaries[hub.code];
    if (rawCoords) {
      drawCountryBoundary(rawCoords, hub.color);
    }
  });
}

function disposeGroup(group: Group) {
  group.traverse((obj) => {
    if (obj instanceof Mesh || obj instanceof Line) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

export function mountGlobeScene({
  container,
  controlsRef,
  onDisableAutoRotate,
  onProjectPositions,
}: MountGlobeSceneOptions): () => void {
  let disposed = false;
  const size = {
    width: container.clientWidth || 900,
    height: container.clientHeight || 560,
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, size.width / size.height, 0.1, 1000);

  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(size.width, size.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.appendChild(renderer.domElement);

  const textureLoader = new TextureLoader();
  const dayTexture = textureLoader.load('/assets/earth_day.jpg');
  const nightTexture = textureLoader.load('/assets/earth_night.jpg');
  const bumpTexture = textureLoader.load('/assets/earth_topology.png');

  const earthGeo = new SphereGeometry(GLOBE_RADIUS, 64, 64);
  const earthMat = new MeshStandardMaterial({
    map: dayTexture,
    bumpMap: bumpTexture,
    bumpScale: 0.85,
    roughness: 0.65,
    metalness: 0.1,
    emissiveMap: nightTexture,
    emissive: new Color(0xf59e0b),
    emissiveIntensity: 0.45,
  });
  scene.add(new Mesh(earthGeo, earthMat));

  const atmoGeo = new SphereGeometry(GLOBE_RADIUS * 1.018, 64, 64);
  const atmoMat = new MeshBasicMaterial({
    color: 0xff8fa3,
    transparent: true,
    opacity: 0.22,
    side: BackSide,
    blending: AdditiveBlending,
  });
  scene.add(new Mesh(atmoGeo, atmoMat));

  scene.add(new AmbientLight(0xfff6ed, 0.85));
  const sunLight = new DirectionalLight(0xfffaed, 2.2);
  sunLight.position.set(160, 90, 150);
  scene.add(sunLight);

  const countryFillsGroup = new Group();
  const countryLinesGroup = new Group();
  scene.add(countryFillsGroup);
  scene.add(countryLinesGroup);

  // Fetch 519 KB GeoJSON boundaries as a static asset so the JS bundle stays lean.
  fetch('/assets/countryBoundaries.json')
    .then((res) => (res.ok ? res.json() : null))
    .then((boundaries: Record<string, CountryBoundaryGeometry> | null) => {
      if (disposed || !boundaries) return;
      buildCountryOverlays(boundaries, countryFillsGroup, countryLinesGroup);
    })
    .catch(() => undefined);

  const hubObjects: Array<{ hub: Hub; pos: Vector3; ringMesh: Mesh }> = [];
  const beaconGroup = new Group();

  HUBS.forEach((hub) => {
    const pos = latLngToVector3(hub.lat, hub.lng, GLOBE_RADIUS * 1.002);
    const normal = pos.clone().normalize();

    const dotMesh = new Mesh(
      new SphereGeometry(1.1, 16, 16),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    dotMesh.position.copy(pos);
    beaconGroup.add(dotMesh);

    const rayPoints = [pos, pos.clone().add(normal.clone().multiplyScalar(9))];
    const rayLine = new Line(
      new BufferGeometry().setFromPoints(rayPoints),
      new LineBasicMaterial({
        color: hub.color,
        linewidth: 2,
        transparent: true,
        opacity: 0.85,
      }),
    );
    beaconGroup.add(rayLine);

    const ringMesh = new Mesh(
      new RingGeometry(1.3, 3.0, 32),
      new MeshBasicMaterial({
        color: hub.color,
        side: DoubleSide,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    ringMesh.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.2)));
    ringMesh.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
    beaconGroup.add(ringMesh);

    hubObjects.push({ hub, pos, ringMesh });
  });
  scene.add(beaconGroup);

  const arcLinesGroup = new Group();
  const photons: Array<{
    mesh: Mesh;
    curve: QuadraticBezierCurve3;
    speed: number;
    offset: number;
  }> = [];

  CORRIDOR_CONNECTIONS.forEach(([fromCode, toCode], index) => {
    const fromHub = HUBS.find((h) => h.code === fromCode);
    const toHub = HUBS.find((h) => h.code === toCode);
    if (!fromHub || !toHub) return;

    const p1 = latLngToVector3(fromHub.lat, fromHub.lng, GLOBE_RADIUS * 1.002);
    const p2 = latLngToVector3(toHub.lat, toHub.lng, GLOBE_RADIUS * 1.002);

    const mid = new Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const dist = p1.distanceTo(p2);
    const altitude = GLOBE_RADIUS * (1.05 + Math.min(0.25, dist / (GLOBE_RADIUS * 4)));
    mid.normalize().multiplyScalar(altitude);

    const curve = new QuadraticBezierCurve3(p1, mid, p2);
    const arcLine = new Line(
      new BufferGeometry().setFromPoints(curve.getPoints(45)),
      new LineDashedMaterial({
        color: index % 2 === 0 ? 0xe63960 : 0xe5b061,
        dashSize: 2.5,
        gapSize: 1.5,
        linewidth: 1.5,
        transparent: true,
        opacity: 0.65,
      }),
    );
    arcLine.computeLineDistances();
    arcLinesGroup.add(arcLine);

    const photonMesh = new Mesh(
      new SphereGeometry(0.9, 12, 12),
      new MeshBasicMaterial({ color: 0xfff6ed }),
    );
    arcLinesGroup.add(photonMesh);
    photons.push({
      mesh: photonMesh,
      curve,
      speed: 0.12 + (index % 5) * 0.04,
      offset: (index * 0.17) % 1.0,
    });
  });
  scene.add(arcLinesGroup);

  const state = controlsRef.current;

  const onMouseDown = (e: MouseEvent) => {
    state.isDragging = true;
    state.autoRotate = false;
    onDisableAutoRotate();
    state.lastMouseX = e.clientX;
    state.lastMouseY = e.clientY;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!state.isDragging) return;
    state.targetLng -= (e.clientX - state.lastMouseX) * 0.35;
    state.targetLat = Math.max(-85, Math.min(85, state.targetLat + (e.clientY - state.lastMouseY) * 0.35));
    state.lastMouseX = e.clientX;
    state.lastMouseY = e.clientY;
  };

  const onMouseUp = () => {
    state.isDragging = false;
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    state.targetDistance = Math.max(125, Math.min(320, state.targetDistance + e.deltaY * 0.12));
  };

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      state.isDragging = true;
      state.autoRotate = false;
      onDisableAutoRotate();
      state.lastMouseX = e.touches[0].clientX;
      state.lastMouseY = e.touches[0].clientY;
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    if (!state.isDragging || e.touches.length !== 1) return;
    state.targetLng -= (e.touches[0].clientX - state.lastMouseX) * 0.45;
    state.targetLat = Math.max(-85, Math.min(85, state.targetLat + (e.touches[0].clientY - state.lastMouseY) * 0.45));
    state.lastMouseX = e.touches[0].clientX;
    state.lastMouseY = e.touches[0].clientY;
  };

  const onTouchEnd = () => {
    state.isDragging = false;
  };

  const dom = renderer.domElement;
  dom.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  dom.addEventListener('wheel', onWheel, { passive: false });
  dom.addEventListener('touchstart', onTouchStart, { passive: true });
  dom.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd);

  const handleResize = () => {
    const w = container.clientWidth || 900;
    const h = container.clientHeight || 560;
    size.width = w;
    size.height = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  let animId = 0;
  const clock = new Clock();

  const animate = () => {
    animId = requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    if (state.autoRotate) {
      state.targetLng += 0.08;
    }

    state.currentLng += (state.targetLng - state.currentLng) * 0.08;
    state.currentLat += (state.targetLat - state.currentLat) * 0.08;
    state.currentDistance += (state.targetDistance - state.currentDistance) * 0.08;

    camera.position.copy(latLngToVector3(state.currentLat, state.currentLng, state.currentDistance));
    camera.lookAt(0, 0, 0);

    photons.forEach((p) => {
      const progress = (elapsedTime * p.speed + p.offset) % 1.0;
      p.mesh.position.copy(p.curve.getPoint(progress));
    });

    const ringScale = 1.0 + Math.sin(elapsedTime * 4) * 0.3;
    hubObjects.forEach((h) => {
      h.ringMesh.scale.set(ringScale, ringScale, 1);
    });

    const nextProjected: Record<string, ProjectedHubPosition> = {};
    const toCam = camera.position.clone().normalize();
    const hw = size.width / 2;
    const hh = size.height / 2;

    hubObjects.forEach(({ hub, pos }) => {
      const dot = toCam.dot(pos.clone().normalize());
      if (dot > 0.25) {
        const projected = pos.clone().project(camera);
        nextProjected[hub.code] = {
          x: projected.x * hw + hw,
          y: -(projected.y * hh) + hh,
          visible: true,
        };
      } else {
        nextProjected[hub.code] = { x: 0, y: 0, visible: false };
      }
    });

    onProjectPositions(nextProjected);
    renderer.render(scene, camera);
  };

  animate();

  return () => {
    disposed = true;
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', handleResize);
    dom.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    dom.removeEventListener('wheel', onWheel);
    dom.removeEventListener('touchstart', onTouchStart);
    dom.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    if (container.contains(dom)) {
      container.removeChild(dom);
    }
    earthGeo.dispose();
    earthMat.dispose();
    atmoGeo.dispose();
    atmoMat.dispose();
    dayTexture.dispose();
    nightTexture.dispose();
    bumpTexture.dispose();
    disposeGroup(countryFillsGroup);
    disposeGroup(countryLinesGroup);
    disposeGroup(beaconGroup);
    disposeGroup(arcLinesGroup);
    renderer.dispose();
  };
}
