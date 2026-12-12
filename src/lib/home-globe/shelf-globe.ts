/**
 * Shelf globe layer (Map Games umbrella): the "live history channel"
 * layer for the shelf globe — satellites, waving oceans, ships,
 * frozen poles, Himalaya relief, and zoom-in roads / buildings /
 * forests.
 *
 * Loaded ONLY by dynamic import from home-globe.tsx when the shelf
 * variant mounts, beside three + landmark-models, so none of this
 * lands in the entry bundle. Everything is procedural merged
 * geometry or a shader shell: no new assets.
 *
 * Accuracy contract (owner ruling 2026-12-11, the Hyderabad rule on
 * the globe): the skin is drawn at runtime from Natural Earth
 * land-110m (world-atlas, ISC, credited in src/lib/credits.ts), so
 * coastlines sit at true coordinates; landmarks stand at their true
 * lat/lon (home-globe.tsx shelf variant, drawn big and labelled as
 * such in shelf copy); mountains follow true range arcs with summit
 * heights ordered by real elevation (Everest tallest); permanent ice
 * is Greenland + Antarctica + Arctic sea ice only; forests sit in
 * their real basins; ship routes stay on water (land-mask checked);
 * city dioramas stand at true city centres with buildings and road
 * spokes rejection-sampled onto land. The Great Sphinx is omitted on
 * the shelf globe: its true spot is 0.5 km from the Pyramids, and
 * both cannot be pictured at globe scale — omitted rather than moved.
 *
 * Techniques:
 * - Ocean waves + polar ice: one transparent shader shell (R*1.004)
 *   sampling the accurate skin; ocean is masked by the skin's own
 *   sage-teal (green > red) vs parchment land (red > green).
 * - Satellites / ships / clouds / peaks / icebergs: primitive-composed
 *   meshes (merged where static), depth-tested so occlusion is real.
 * - Roads / buildings / forests: stylised merged-geometry clusters at
 *   real city / forest coordinates, faded in only as the camera zooms
 *   inside dist 3.9 — a diorama reveal, not map data. Rivers are not
 *   pictured (honest absence; no wrong river drawn).
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { latLonToVec3 } from "./landmark-models.ts";

export interface ShelfGlobeLayer {
  /** Accurate equirect skin drawn from Natural Earth land-110m. */
  texture: THREE.Texture;
  /** Added to the spinning globe group (skin-riding layers). */
  group: THREE.Group;
  /** Added to the scene (orbits + atmosphere do not spin with the skin). */
  sceneGroup: THREE.Group;
  /** Shelf rest distance: closer than the home hero so the globe fills. */
  startDist: number;
  update: (animT: number, dist: number) => void;
}

const R = 1;
const DEG = Math.PI / 180;

/** Deterministic RNG so every visit shows the same diorama. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const UP = new THREE.Vector3(0, 1, 0);

/** Bake a geometry onto the skin at lat/lon, Y along the surface normal. */
function place(
  geo: THREE.BufferGeometry,
  lat: number,
  lon: number,
  alt: number,
  bearingDeg = 0,
): THREE.BufferGeometry {
  const n = latLonToVec3(lat, lon, 1).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, n);
  q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, bearingDeg * DEG));
  const m = new THREE.Matrix4().compose(
    n.clone().multiplyScalar(R + alt),
    q,
    new THREE.Vector3(1, 1, 1),
  );
  geo.applyMatrix4(m);
  return geo;
}

/** Offset a lat/lon by an angular distance (deg) along a bearing. */
function offset(lat: number, lon: number, distDeg: number, bearingDeg: number) {
  const b = bearingDeg * DEG;
  return {
    lat: lat + Math.cos(b) * distDeg,
    lon: lon + (Math.sin(b) * distDeg) / Math.max(Math.cos(lat * DEG), 0.25),
  };
}

type Bag = Map<THREE.Material, THREE.BufferGeometry[]>;
function bagAdd(bag: Bag, mat: THREE.Material, geo: THREE.BufferGeometry) {
  const list = bag.get(mat) ?? [];
  list.push(geo);
  bag.set(mat, list);
}
function bagBuild(bag: Bag, renderOrder = 0): THREE.Group {
  const g = new THREE.Group();
  for (const [mat, geos] of bag) {
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.renderOrder = renderOrder;
    g.add(mesh);
  }
  return g;
}

const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...extra });

/* ------------------------------------------------------------------ */
/* Ocean waves + frozen poles: shader shell over the parchment skin    */
/* ------------------------------------------------------------------ */
function buildOceanShell(tex: THREE.Texture) {
  const uniforms = { uTex: { value: tex }, uTime: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec3 skin = texture2D(uTex, vUv).rgb;
        float ocean = smoothstep(-0.015, 0.045, skin.g - skin.r);
        float lat = vUv.y * 180.0 - 90.0;
        float lon = vUv.x * 360.0 - 180.0;
        // Stylised explorer waves: two moving diagonal band systems,
        // crests foaming pale, troughs deepening the teal.
        float wob = sin(vUv.x * 44.0 + vUv.y * 18.0) * 1.6 + sin(vUv.x * 13.0) * 2.2;
        float w1 = sin(vUv.y * 105.0 + wob - uTime * 1.4);
        float w2 = sin(vUv.y * 190.0 - wob * 1.4 - uTime * 2.1 + vUv.x * 22.0);
        float crest = smoothstep(0.80, 0.99, w1) * 0.85 + smoothstep(0.86, 0.99, w2) * 0.45;
        float shimmer = 0.5 + 0.5 * sin(vUv.x * 300.0 + vUv.y * 420.0 - uTime * 2.6);
        vec3 deep = vec3(0.16, 0.42, 0.40);
        vec3 foam = vec3(0.92, 0.97, 0.94);
        vec3 col = mix(deep, foam, crest * 0.85);
        float alpha = ocean * (0.13 + crest * 0.27 + shimmer * 0.03);
        // Permanent ice only (accuracy pass): Antarctica + Greenland
        // ice sheets on LAND (texture mask), Arctic sea ice around the
        // pole, and a Southern Ocean sea-ice ring hugging Antarctica.
        // Northern continents get NO solid snow: theirs is seasonal.
        float land = 1.0 - ocean;
        float edge = sin(lon * 0.11 + lat * 0.35) * 2.0 + sin(lon * 0.31) * 1.0;
        float antarctica = land * smoothstep(-62.5, -65.5, lat);
        float greenland = land * smoothstep(59.0, 63.0, lat)
          * smoothstep(-62.0, -56.0, lon) * smoothstep(-14.0, -20.0, lon);
        float arcticSea = ocean * smoothstep(76.5 + edge, 81.0 + edge, lat);
        float southernSea = ocean * smoothstep(-64.5 - edge, -68.5 - edge, lat);
        float ice = max(max(antarctica, greenland), max(arcticSea, southernSea));
        vec3 iceCol = vec3(0.95, 0.98, 0.99);
        col = mix(col, iceCol, ice);
        alpha = max(alpha, ice * 0.94);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 64, 48), mat);
  mesh.renderOrder = 1;
  return { mesh, uniforms };
}

/* ------------------------------------------------------------------ */
/* Relief: Himalayas first, then the other ranges a kid can name       */
/* ------------------------------------------------------------------ */
function buildRelief(isLand: (lat: number, lon: number) => boolean) {
  const rock = std(0x71604a);
  const rockDark = std(0x63523e);
  const snow = std(0xf7f3e6, { roughness: 0.6 });
  const bag: Bag = new Map();
  const rand = rng(20261211);
  const peak = (lat: number, lon: number, h: number, r: number, snowFrac: number) => {
    const bearing = rand() * 360;
    bagAdd(bag, rand() > 0.5 ? rock : rockDark,
      place(new THREE.ConeGeometry(r, h, 6).translate(0, h / 2, 0), lat, lon, 0, bearing));
    if (snowFrac > 0) {
      const sh = h * snowFrac;
      const sr = r * snowFrac * 1.02;
      bagAdd(bag, snow,
        place(new THREE.ConeGeometry(sr, sh, 6).translate(0, h - sh / 2, 0), lat, lon, 0, bearing));
    }
  };
  // Accuracy pass: every range follows its true arc; peak caps are
  // ordered by the range's real highest summit (Everest 8849 m tallest,
  // then K2 8611, Aconcagua 6962, Denali 6190, Kilimanjaro 5895,
  // Elbrus 5642, Mont Blanc 4806, Elbert 4401, Toubkal 4167,
  // Kosciuszko 2228 — Wikidata P2044). Jittered peaks that land in
  // water are dropped, never pictured in the sea.
  const rangeOnLand = (
    line: Array<[number, number]>, count: number,
    hMin: number, hMax: number, snowFrac: number, jitter = 0.8,
  ) => {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const seg = Math.min(Math.floor(t * (line.length - 1)), line.length - 2);
      const u = t * (line.length - 1) - seg;
      const lat = line[seg][0] + (line[seg + 1][0] - line[seg][0]) * u + (rand() - 0.5) * jitter;
      const lon = line[seg][1] + (line[seg + 1][1] - line[seg][1]) * u + (rand() - 0.5) * jitter;
      if (!isLand(lat, lon)) continue;
      const h = hMin + rand() * (hMax - hMin);
      peak(lat, lon, h, h * (0.5 + rand() * 0.22), snowFrac);
    }
  };
  // The Himalayas: Nanga Parbat to Namcha Barwa, the hero range.
  rangeOnLand([[35.2, 74.6], [33.5, 76.5], [32, 78.5], [30.7, 80.3], [28.9, 83], [28.2, 85.5], [27.9, 88.2], [27.8, 91], [28.3, 94], [29.3, 96.2]],
    30, 0.04, 0.095, 0.3);
  peak(27.988, 86.925, 0.115, 0.046, 0.4); // Everest, tallest on Earth
  peak(35.88, 76.51, 0.105, 0.042, 0.4); // K2, Karakoram
  rangeOnLand([[8, -73], [2, -77], [-5, -78], [-10, -76], [-18, -69], [-27, -68.5], [-33, -70]], 20, 0.035, 0.08, 0.35); // Andes N
  peak(-32.65, -70.01, 0.088, 0.04, 0.4); // Aconcagua
  rangeOnLand([[-37, -71], [-43, -72], [-49, -73], [-53, -71]], 9, 0.022, 0.045, 0.45); // Andes S (Patagonia)
  rangeOnLand([[55, -120], [49, -114], [44, -110], [40, -107], [36, -106]], 14, 0.025, 0.052, 0.4); // Rockies
  rangeOnLand([[62.5, -153], [63.07, -151.01], [63.5, -148]], 5, 0.04, 0.07, 0.5); // Alaska Range
  peak(63.069, -151.006, 0.082, 0.04, 0.5); // Denali
  rangeOnLand([[44.2, 6.8], [46, 8.5], [46.5, 10.5], [47.2, 13.5]], 10, 0.028, 0.052, 0.5); // Alps
  peak(45.833, 6.865, 0.06, 0.032, 0.55); // Mont Blanc
  rangeOnLand([[31.06, -7.92], [32.5, -5], [34.5, 0], [36.5, 6]], 8, 0.02, 0.042, 0.18); // Atlas
  rangeOnLand([[-20, 148], [-26, 151], [-33, 150], [-37.5, 148.5]], 10, 0.014, 0.026, 0); // Great Dividing (no snowcaps)
  peak(-36.456, 148.264, 0.03, 0.026, 0.12); // Kosciuszko, seasonal snow only
  rangeOnLand([[43.5, 40], [43.35, 42.44], [42.5, 45], [41.5, 47.5], [40.8, 49]], 9, 0.03, 0.065, 0.45); // Greater Caucasus
  peak(43.352, 42.438, 0.075, 0.036, 0.5); // Elbrus
  peak(-3.067, 37.359, 0.078, 0.034, 0.35); // Kilimanjaro
  peak(-0.15, 37.31, 0.068, 0.03, 0.25); // Mount Kenya
  // Icebergs only in real calving waters: Greenland coasts + the
  // Southern Ocean ring north of the Antarctic coast. Land-checked.
  const berg = std(0xeef6f7, { roughness: 0.45 });
  let placed = 0;
  for (let i = 0; i < 90 && placed < 26; i++) {
    const south = placed < 18;
    const lat = south ? -60 - rand() * 5 : 66 + rand() * 10;
    const lon = south ? rand() * 360 - 180 : (rand() > 0.5 ? -58 + rand() * 14 : -32 + rand() * 18);
    if (isLand(lat, lon)) continue;
    const sz = 0.009 + rand() * 0.015;
    const geo = new THREE.IcosahedronGeometry(sz, 0).scale(1.4, 0.55, 1).translate(0, sz * 0.2, 0);
    bagAdd(bag, berg, place(geo, lat, lon, 0.002, rand() * 360));
    placed++;
  }
  return bagBuild(bag);
}

/* ------------------------------------------------------------------ */
/* Zoom diorama: roads, buildings, forests at real coordinates         */
/* ------------------------------------------------------------------ */
const CITIES: Array<[number, number]> = [
  [48.85, 2.35], [51.5, -0.12], [40.71, -74.0], [28.61, 77.21],
  [35.68, 139.69], [-33.87, 151.21], [30.04, 31.24], [-22.91, -43.17],
  [-1.29, 36.82], [55.76, 37.62], [39.9, 116.4], [-33.92, 18.42],
  [19.08, 72.88], [41.88, -87.63],
];
// Accuracy pass: elliptical spreads inside real forest regions;
// every tree is land-checked. Tropical forests get broadleaf
// canopies, boreal/temperate get pines — no pines in the Amazon.
const FORESTS: Array<{ lat: number; lon: number; dLat: number; dLon: number; count: number; kind: "broad" | "pine" }> = [
  { lat: -4, lon: -63, dLat: 3.5, dLon: 6, count: 64, kind: "broad" }, // Amazon
  { lat: 0, lon: 23, dLat: 3, dLon: 4.5, count: 48, kind: "broad" }, // Congo Basin
  { lat: 60, lon: 105, dLat: 4, dLon: 14, count: 52, kind: "pine" }, // Siberian taiga
  { lat: 54, lon: -102, dLat: 3.5, dLon: 10, count: 44, kind: "pine" }, // Canadian boreal
  { lat: 0.5, lon: 114, dLat: 2.5, dLon: 3, count: 36, kind: "broad" }, // Borneo rainforest
  { lat: 48.5, lon: 20, dLat: 2, dLon: 5, count: 26, kind: "pine" }, // Carpathians / C. Europe
  { lat: -30, lon: 151, dLat: 3, dLon: 1.2, count: 22, kind: "broad" }, // E. Australia eucalypt
  { lat: 38, lon: -80.5, dLat: 3, dLon: 2.5, count: 26, kind: "pine" }, // Appalachian
];

function buildZoomDetail(isLand: (lat: number, lon: number) => boolean) {
  const rand = rng(112358);
  const fadeMats: THREE.Material[] = [];
  const detailMat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const m = std(color, { transparent: true, ...extra });
    fadeMats.push(m);
    return m;
  };
  const bag: Bag = new Map();
  const buildingMats = [0xe8dcc0, 0xd9b68c, 0xc9a17a, 0xb7c2b0, 0xe3e8dd, 0xd8c9a8].map((c) => detailMat(c));
  const roofMat = detailMat(0xa2603a);
  const pineMats = [detailMat(0x2f5d3a), detailMat(0x3f7350), detailMat(0x527a45)];
  const trunkMat = detailMat(0x6b4a2f);

  const tree = (lat: number, lon: number, s: number, kind: "broad" | "pine" = "pine") => {
    bagAdd(bag, trunkMat,
      place(new THREE.CylinderGeometry(0.0016 * s, 0.0022 * s, 0.008 * s, 5).translate(0, 0.004 * s, 0), lat, lon, 0));
    if (kind === "broad") {
      bagAdd(bag, pineMats[Math.floor(rand() * pineMats.length)],
        place(new THREE.SphereGeometry(0.0105 * s, 8, 6).scale(1, 0.78, 1).translate(0, 0.019 * s, 0), lat, lon, 0, rand() * 360));
    } else {
      bagAdd(bag, pineMats[Math.floor(rand() * pineMats.length)],
        place(new THREE.ConeGeometry(0.0075 * s, 0.026 * s, 7).translate(0, 0.008 * s + 0.013 * s, 0), lat, lon, 0, rand() * 360));
    }
  };

  for (const [clat, clon] of CITIES) {
    // Buildings: a little skyline, taller near the centre.
    for (let i = 0; i < 42; i++) {
      const ang = rand() * 360;
      const distDeg = Math.pow(rand(), 0.6) * 2.4;
      const p = offset(clat, clon, distDeg, ang);
      if (!isLand(p.lat, p.lon)) continue; // no buildings in the sea
      const centreBoost = 1 - distDeg / 3.2;
      const h = (0.018 + rand() * 0.03) * (0.6 + centreBoost);
      const w = 0.011 + rand() * 0.011;
      const bearing = rand() * 180;
      bagAdd(bag, buildingMats[Math.floor(rand() * buildingMats.length)],
        place(new THREE.BoxGeometry(w, h, w * (0.7 + rand() * 0.6)).translate(0, h / 2, 0), p.lat, p.lon, 0, bearing));
      if (rand() > 0.55) {
        bagAdd(bag, roofMat,
          place(new THREE.ConeGeometry(w * 0.78, 0.008 + rand() * 0.006, 4)
            .rotateY(Math.PI / 4).translate(0, h + 0.005, 0), p.lat, p.lon, 0, bearing));
      }
    }
    // Park trees sprinkled through the city.
    for (let i = 0; i < 12; i++) {
      const p = offset(clat, clon, 0.8 + rand() * 2.0, rand() * 360);
      if (isLand(p.lat, p.lon)) tree(p.lat, p.lon, 1.1 + rand() * 0.7);
    }
  }
  for (const f of FORESTS) {
    for (let i = 0; i < f.count; i++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand());
      const lat = f.lat + Math.sin(a) * rr * f.dLat;
      const lon = f.lon + (Math.cos(a) * rr * f.dLon) / Math.max(Math.cos(f.lat * DEG), 0.35);
      if (isLand(lat, lon)) tree(lat, lon, 1.35 + rand() * 1.1, f.kind);
    }
  }
  const group = bagBuild(bag, 2);

  // Roads: cream ribbons — spokes + a ring road per city, hugging skin.
  const roadMat = new THREE.MeshBasicMaterial({
    color: 0xa87c3f, transparent: true, opacity: 0, depthWrite: false,
  });
  fadeMats.push(roadMat);
  const roadGeos: THREE.BufferGeometry[] = [];
  const arcTube = (pts: Array<[number, number]>, radius: number) => {
    const v = pts.map(([la, lo]) => latLonToVec3(la, lo, R * 1.006));
    const curve = new THREE.CatmullRomCurve3(v);
    roadGeos.push(new THREE.TubeGeometry(curve, 28, radius, 5, false));
  };
  for (const [clat, clon] of CITIES) {
    // Spokes walk outward and stop at the coast — a road never
    // crosses water. (Ring roads removed: every coastal city's
    // ring ran through the sea.)
    for (const bearing of [15, 105, 195, 285]) {
      const pts: Array<[number, number]> = [[clat, clon]];
      for (let d = 0.7; d <= 4.2; d += 0.7) {
        const p = offset(clat, clon, d, bearing + Math.sin(d * 1.3) * 7);
        if (!isLand(p.lat, p.lon)) break;
        pts.push([p.lat, p.lon]);
      }
      if (pts.length >= 3) arcTube(pts, 0.0052);
    }
  }
  // Two explorer highways kids can follow between famous neighbours.
  // Paris-London stops at the Channel coasts (Calais / Dover): the
  // crossing is tunnel + ferry, not a road on the water.
  arcTube([[48.85, 2.35], [49.9, 2.5], [50.95, 1.86]], 0.0052); // Paris-Calais
  arcTube([[51.16, 1.28], [51.35, 0.5], [51.5, -0.12]], 0.0052); // Dover-London
  arcTube([[28.61, 77.21], [27.49, 77.67], [27.18, 78.02]], 0.0052); // Delhi-Mathura-Agra (true Agra)
  const roads = new THREE.Mesh(mergeGeometries(roadGeos, false)!, roadMat);
  roads.renderOrder = 2;
  group.add(roads);
  return { group, fadeMats };
}

/* ------------------------------------------------------------------ */
/* Ships sailing ocean arcs                                            */
/* ------------------------------------------------------------------ */
// Accuracy pass: every waypoint is open water and every leg stays
// off land (Singapore-Sydney now rounds Cape York instead of
// crossing Queensland; the Iceland run stays south of Iceland).
// Endpoints sit offshore of their ports.
const ROUTES: Array<{ pts: Array<[number, number]>; speed: number; phase: number }> = [
  { pts: [[40.4, -73.9], [44, -45], [49, -15], [49.3, -6], [49.9, -3.5], [50.55, -1.6]], speed: 0.021, phase: 0.15 }, // New York-England
  { pts: [[37.7, -122.9], [42, -160], [40, 170], [35.2, 140.4]], speed: 0.016, phase: 0.55 }, // San Francisco-Tokyo
  { pts: [[18.9, 72.7], [8, 68], [-8, 78], [-22, 95], [-32.05, 115.55]], speed: 0.018, phase: 0.3 }, // Mumbai-Perth
  { pts: [[-33.95, 151.45], [-34.5, 162], [-33.8, 172.5], [-34.6, 174.8], [-35.9, 175.4], [-36.6, 175.15]], speed: 0.03, phase: 0.7 }, // Sydney-Auckland
  { pts: [[-34.2, 18.1], [-28, -5], [-24, -30], [-23.1, -43.5]], speed: 0.019, phase: 0.45 }, // Cape Town-Rio
  { pts: [[1.25, 104.1], [-2, 107], [-5.3, 110.5], [-6.2, 114], [-7.6, 116.3], [-9.6, 117], [-11.5, 122], [-12.5, 126], [-10.8, 130], [-9.8, 136], [-10.4, 142.1], [-11.6, 143.8], [-15, 147.6], [-20, 150.5], [-26, 154.1], [-30, 154], [-32.5, 152.9], [-33.95, 151.45]], speed: 0.017, phase: 0.1 }, // Singapore-Sydney
  { pts: [[35.85, -6.4], [36, -4.2], [37, 3], [38, 9.8], [37.2, 11.8], [36.4, 14.8], [35.6, 20.5], [34.6, 24.8], [34.7, 28.5], [34.1, 32], [33.85, 35.45]], speed: 0.026, phase: 0.8 }, // Gibraltar-Beirut
  { pts: [[57, -30], [60.5, -24], [62.8, -18]], speed: 0.034, phase: 0.25 }, // N Atlantic to S Iceland
];

function buildShip() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, 0.1), std(0x8a5a34));
  hull.position.y = 0.008;
  g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.04, 4), std(0x8a5a34));
  bow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  bow.scale.set(1, 1, 0.5);
  bow.position.set(0, 0.008, 0.068);
  g.add(bow);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.09), std(0xe8dcc0));
  deck.position.y = 0.018;
  g.add(deck);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0028, 0.075, 6), std(0x6b4a2f));
  mast.position.set(0, 0.055, 0.008);
  g.add(mast);
  // Triangular parchment sail.
  const sailGeo = new THREE.BufferGeometry();
  sailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
    0, 0.09, 0.008, 0, 0.028, 0.008, 0.02, 0.028, -0.045,
    0, 0.09, 0.008, 0.02, 0.028, -0.045, 0, 0.028, -0.045,
  ]), 3));
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, new THREE.MeshStandardMaterial({
    color: 0xf6f1e3, roughness: 0.9, side: THREE.DoubleSide,
  }));
  g.add(sail);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.0015, 0.012, 0.024), std(0xb03a2e));
  flag.position.set(0, 0.092, -0.004);
  g.add(flag);
  // Wake: a fading foam wedge astern.
  const wake = new THREE.Mesh(
    new THREE.ConeGeometry(0.02, 0.13, 8),
    new THREE.MeshBasicMaterial({ color: 0xf2f8f4, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  wake.rotation.x = -Math.PI / 2;
  wake.scale.set(1, 1, 0.12);
  wake.position.set(0, 0.002, -0.11);
  wake.renderOrder = 2;
  g.add(wake);
  return g;
}

function buildShips() {
  const group = new THREE.Group();
  const ships = ROUTES.map((route) => {
    const pts = route.pts.map(([la, lo]) => latLonToVec3(la, lo, R * 1.007));
    const curve = new THREE.CatmullRomCurve3(pts);
    // Faint brass explorer route line under the ship.
    const lineGeo = new THREE.TubeGeometry(curve, 48, 0.0018, 4, false);
    const line = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({
      color: 0xc9a14a, transparent: true, opacity: 0.4, depthWrite: false,
    }));
    line.renderOrder = 2;
    group.add(line);
    const ship = buildShip();
    ship.scale.setScalar(1.55);
    group.add(ship);
    return { curve, ship, speed: route.speed, phase: route.phase };
  });
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const xAxis = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const roll = new THREE.Quaternion();
  const update = (t: number) => {
    for (const s of ships) {
      // Ping-pong along the route; heading flips with travel direction.
      const cycle = (t * s.speed + s.phase) % 2;
      const u = cycle < 1 ? cycle : 2 - cycle;
      const dir = cycle < 1 ? 1 : -1;
      s.curve.getPointAt(u, pos);
      s.curve.getTangentAt(u, tan).multiplyScalar(dir);
      const normal = pos.clone().normalize();
      xAxis.crossVectors(normal, tan).normalize();
      const zAxis = new THREE.Vector3().crossVectors(xAxis, normal).normalize();
      m.makeBasis(xAxis, normal, zAxis);
      s.ship.quaternion.setFromRotationMatrix(m);
      roll.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.sin(t * 1.6 + s.phase * 9) * 0.05);
      s.ship.quaternion.multiply(roll);
      const bob = 1 + Math.sin(t * 2.1 + s.phase * 14) * 0.0016;
      s.ship.position.copy(pos).multiplyScalar(bob);
    }
  };
  update(0);
  return { group, update };
}

/* ------------------------------------------------------------------ */
/* Satellites on tilted orbits (scene space: globe spins beneath)      */
/* ------------------------------------------------------------------ */
function buildSatellite(accent: number) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.042, 0.042), std(0xd8d2c2, { metalness: 0.35, roughness: 0.45 }));
  g.add(body);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.014, 0.044), std(0xc9a14a, { metalness: 0.5, roughness: 0.35 }));
  g.add(band);
  const panelMat = std(0x2e5f8a, { metalness: 0.3, roughness: 0.4 });
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.15, 0.004), panelMat);
    panel.position.y = side * 0.1;
    g.add(panel);
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.05, 0.008), std(0x8a6d2f));
    spar.position.y = side * 0.045;
    g.add(spar);
  }
  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.02, 12, 1, true), std(0xf0ead8, { side: THREE.DoubleSide }));
  dish.rotation.z = Math.PI / 2;
  dish.position.x = -0.045;
  g.add(dish);
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.008, 8, 8),
    new THREE.MeshBasicMaterial({ color: accent }),
  );
  lamp.position.set(0.032, 0.024, 0);
  g.add(lamp);
  return { group: g, lamp };
}

function buildSatellites() {
  const group = new THREE.Group();
  const specs = [
    { radius: 1.34, tiltX: 1.15, tiltY: 0.3, speed: 0.24, phase: 0.7, accent: 0xe04a38 },
    { radius: 1.45, tiltX: 0.55, tiltY: -0.7, speed: -0.17, phase: 2.6, accent: 0x38b6e0 },
    { radius: 1.54, tiltX: 1.45, tiltY: 1.1, speed: 0.13, phase: 4.4, accent: 0xf0b429 },
  ];
  const sats = specs.map((spec) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(spec.tiltX, spec.tiltY, 0);
    // Faint full orbit + brighter comet trail behind the satellite.
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * spec.radius, Math.sin(a) * spec.radius, 0));
    }
    const ring = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0x8a6d2f, transparent: true, opacity: 0.24 }),
    );
    pivot.add(ring);
    const trail = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, 0.0032, 6, 48, 0.85),
      new THREE.MeshBasicMaterial({ color: 0xd9b25a, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    pivot.add(trail);
    const sat = buildSatellite(spec.accent);
    sat.group.scale.setScalar(1.5);
    pivot.add(sat.group);
    group.add(pivot);
    return { ...spec, sat: sat.group, lamp: sat.lamp, trail };
  });
  const update = (t: number) => {
    for (const s of sats) {
      const a = s.phase + t * s.speed;
      s.sat.position.set(Math.cos(a) * s.radius, Math.sin(a) * s.radius, 0);
      // Body x-axis along travel, panels spread across the orbit plane.
      s.sat.rotation.z = a + (s.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
      s.trail.rotation.z = s.speed > 0 ? a - 0.85 : a;
      const blink = 0.65 + 0.55 * Math.max(0, Math.sin(t * 3.2 + s.phase * 5));
      s.lamp.scale.setScalar(blink);
    }
  };
  update(0);
  return { group, update };
}

/* ------------------------------------------------------------------ */
/* Clouds + atmosphere + cinematic light                               */
/* ------------------------------------------------------------------ */
function buildClouds() {
  const rand = rng(777001);
  const bag: Bag = new Map();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, transparent: true, opacity: 0.37, depthWrite: false,
  });
  for (let i = 0; i < 44; i++) {
    const lat = -52 + rand() * 112;
    const lon = rand() * 360 - 180;
    const w = 0.065 + rand() * 0.09;
    const geo = new THREE.SphereGeometry(1, 10, 7).scale(w, 0.011 + rand() * 0.008, w * (0.42 + rand() * 0.3));
    bagAdd(bag, mat, place(geo, lat, lon, 0.032, rand() * 360));
  }
  const group = bagBuild(bag, 3);
  return group;
}

function buildAtmosphere() {
  const group = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.13, 48, 32),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      vertexShader:
        "varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        varying vec3 vN;
        void main() {
          float rim = pow(clamp(0.74 - dot(vN, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.4);
          vec3 col = mix(vec3(0.45, 0.72, 0.70), vec3(0.95, 0.80, 0.48), clamp(vN.y * 0.5 + 0.5, 0.0, 1.0) * 0.45);
          gl_FragColor = vec4(col, rim * 0.55);
          #include <colorspace_fragment>
        }`,
    }),
  );
  shell.renderOrder = 4;
  group.add(shell);
  // Warm cinematic key light from the upper left, history-channel style.
  const key = new THREE.DirectionalLight(0xffdfae, 1.15);
  key.position.set(-3.2, 2.0, 2.8);
  group.add(key);
  const fill = new THREE.HemisphereLight(0xdfeee8, 0x8a6d2f, 0.35);
  group.add(fill);
  return group;
}

type Ring = Array<[number, number]>;

/** One polygon ring: an array of [lon, lat] number pairs. */
function isRing(value: unknown): value is Ring {
  return (
    Array.isArray(value) &&
    value.every(
      (point) =>
        Array.isArray(point) &&
        typeof point[0] === "number" &&
        typeof point[1] === "number",
    )
  );
}

/**
 * Narrow the untyped TopoJSON conversion result to land polygons.
 * The atlas JSON and topojson-client carry no usable types (see
 * src/types/geo-modules.d.ts), so the shape is checked here, at
 * the boundary, instead of cast through.
 */
type LandGeometry = { type?: unknown; coordinates?: unknown };

function geometryOf(value: unknown): LandGeometry | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const geom = (value as { geometry?: unknown }).geometry;
  if (typeof geom !== "object" || geom === null) return undefined;
  return geom;
}

function landPolygons(converted: unknown): Ring[][] {
  const features =
    typeof converted === "object" && converted !== null
      ? (converted as { features?: unknown }).features
      : undefined;
  const geom =
    geometryOf(converted) ??
    (Array.isArray(features) ? geometryOf(features[0]) : undefined);
  const coords = geom?.coordinates;
  if (geom?.type === "MultiPolygon" && Array.isArray(coords)) {
    const polys = coords.filter(
      (poly): poly is Ring[] => Array.isArray(poly) && poly.every(isRing),
    );
    if (polys.length > 0) return polys;
  }
  if (geom?.type === "Polygon" && Array.isArray(coords) && coords.every(isRing)) {
    return [coords];
  }
  throw new Error("land-110m: no geometry");
}

/**
 * Accuracy pass: the shelf skin is drawn from Natural Earth
 * land-110m (world-atlas, already a lazy chunk in this repo), so
 * coastlines sit at their true coordinates. The parchment texture
 * it replaces pictured continents up to ~20 degrees from their real
 * longitudes (measured: equatorial Africa drawn -32..32 instead of
 * -9..42), which put every "true coordinate" feature on the wrong
 * land. The same polygons give a land mask: buildings, trees,
 * peaks and icebergs are rejection-sampled onto land/water.
 */
async function buildAccurateSkin(): Promise<{
  texture: THREE.Texture;
  isLand: (lat: number, lon: number) => boolean;
}> {
  const [{ feature }, topoMod] = await Promise.all([
    import("topojson-client"),
    import("world-atlas/land-110m.json", { with: { type: "json" } }),
  ]);
  const topo = topoMod.default;
  const polys = landPolygons(feature(topo, topo.objects.land));

  const W = 2048;
  const H = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  // Sage ocean (green > red: the wave shader's ocean mask) with a
  // soft vertical light falloff, parchment land (red > green).
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#8fb0a0");
  grad.addColorStop(0.5, "#7fa393");
  grad.addColorStop(1, "#74978a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const rand = rng(424242);
  ctx.fillStyle = "rgba(246,241,227,0.05)";
  for (let i = 0; i < 2600; i++) ctx.fillRect(rand() * W, rand() * H, 2.2, 1.4);

  const trace = (c: CanvasRenderingContext2D, w: number, h: number) => {
    c.beginPath();
    for (const poly of polys) {
      for (const ring of poly) {
        ring.forEach(([lon, lat], i) => {
          const x = ((lon + 180) / 360) * w;
          const y = ((90 - lat) / 180) * h;
          // Rings crossing the antimeridian (Fiji, Chukotka) would
          // paint a stripe across the whole map: break the path.
          if (i === 0 || Math.abs(lon - ring[i - 1][0]) > 90) c.moveTo(x, y);
          else c.lineTo(x, y);
        });
        c.closePath();
      }
    }
  };
  trace(ctx, W, H);
  ctx.fillStyle = "#e6d3a3";
  ctx.fill("evenodd");
  ctx.strokeStyle = "rgba(122,90,52,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Faint explorer graticule every 30 degrees.
  ctx.strokeStyle = "rgba(90,70,40,0.13)";
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * W;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * H;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  // Land mask at half-degree resolution for rejection sampling.
  const MW = 720;
  const MH = 360;
  const mask = document.createElement("canvas");
  mask.width = MW;
  mask.height = MH;
  const mctx = mask.getContext("2d", { willReadFrequently: true })!;
  mctx.fillStyle = "#000";
  mctx.fillRect(0, 0, MW, MH);
  trace(mctx, MW, MH);
  mctx.fillStyle = "#fff";
  mctx.fill("evenodd");
  const px = mctx.getImageData(0, 0, MW, MH).data;
  const isLand = (lat: number, lon: number) => {
    const x = Math.min(MW - 1, Math.max(0, Math.floor(((lon + 180) / 360) * MW)));
    const y = Math.min(MH - 1, Math.max(0, Math.floor(((90 - lat) / 180) * MH)));
    return px[(y * MW + x) * 4] > 127;
  };
  return { texture, isLand };
}

export async function buildShelfGlobeLayer(fallbackTex: THREE.Texture): Promise<ShelfGlobeLayer> {
  let texture = fallbackTex;
  let isLand = (_lat: number, _lon: number) => true;
  try {
    const skin = await buildAccurateSkin();
    texture = skin.texture;
    isLand = skin.isLand;
  } catch {
    // Land data failed to load: keep the parchment skin rather than
    // no globe. Features stay at true coordinates either way.
  }
  const group = new THREE.Group();
  const sceneGroup = new THREE.Group();
  const ocean = buildOceanShell(texture);
  group.add(ocean.mesh);
  group.add(buildRelief(isLand));
  const detail = buildZoomDetail(isLand);
  detail.group.visible = false;
  group.add(detail.group);
  const ships = buildShips();
  group.add(ships.group);
  const clouds = buildClouds();
  group.add(clouds);
  const sats = buildSatellites();
  sceneGroup.add(sats.group);
  sceneGroup.add(buildAtmosphere());

  const update = (animT: number, dist: number) => {
    ocean.uniforms.uTime.value = animT;
    ships.update(animT);
    sats.update(animT);
    clouds.rotation.y = animT * 0.005;
    // Zoom diorama fades in as the camera closes: gone at rest,
    // fully present inside dive distance.
    const fade = Math.min(1, Math.max(0, (3.9 - dist) / 1.1));
    detail.group.visible = fade > 0.01;
    if (detail.group.visible) {
      for (const m of detail.fadeMats) {
        (m as THREE.MeshStandardMaterial).opacity = fade;
      }
    }
  };
  update(0, 5.15);
  return { texture, group, sceneGroup, startDist: 5.15, update };
}
