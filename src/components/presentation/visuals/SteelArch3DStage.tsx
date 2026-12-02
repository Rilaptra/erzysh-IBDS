"use client";

import {
  BoxIcon,
  CameraIcon,
  FlameIcon,
  Grid3x3Icon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "lucide-react";
import type { PointerEvent, ReactElement } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

import { SteelArchBlueprintFallbackSvg } from "@/components/presentation/visuals/SteelArchBlueprintFallbackSvg";
import { cn } from "@/lib/utils";

export interface SteelArch3DStageProps {
  readonly paused?: boolean;
  readonly className?: string;
}

type CameraPresetKey = "isometric" | "side" | "top";
type DisplayModeKey = "solid" | "wireframe" | "heatmap";

interface OrbitTargetState {
  azimuth: number;
  polar: number;
  radius: number;
  targetY: number;
}

const CAMERA_PRESETS: Readonly<Record<CameraPresetKey, OrbitTargetState>> = {
  isometric: { azimuth: 0.68, polar: 1.18, radius: 13.8, targetY: 0.85 },
  side: { azimuth: 0.0, polar: 1.46, radius: 13.2, targetY: 0.9 },
  top: { azimuth: 0.02, polar: 0.22, radius: 14.5, targetY: 0.0 },
};

const BRIDGE_SPAN = 10.0; // 100 m -> 10 units
const HALF_SPAN = BRIDGE_SPAN / 2;
const ARCH_RISE = 2.0; // 20 m -> 2.0 units
const DECK_WIDTH = 1.24; // 10 m clear carriageway + twin outer ribs
const HALF_WIDTH = DECK_WIDTH / 2; // ±0.62 -> outer edge planes for twin arch ribs & hangers
const DECK_Y = 0.0;
const UPPER_CLEARANCE_Y = 0.78; // Minimum vertical clearance height for overhead wind bracing

/** Parabolic arch profile Z(X) = (4f/L^2) * X * (L - X) centered on [-L/2, L/2]. */
function archHeightAt(x: number): number {
  const norm = x / HALF_SPAN;
  return Math.max(0, ARCH_RISE * (1 - norm * norm));
}

/** Smooth Cyan -> Emerald -> Amber heatmap color based on normalized factor t in [0, 1]. */
function computeHeatmapColor(t: number): THREE.Color {
  const clamped = Math.max(0, Math.min(1, t));
  const color = new THREE.Color();
  if (clamped < 0.5) {
    // Cyan (#22d3ee) -> Emerald (#10b981)
    const k = clamped * 2;
    color.setRGB(
      0.133 + (0.063 - 0.133) * k,
      0.827 + (0.725 - 0.827) * k,
      0.933 + (0.506 - 0.933) * k,
    );
  } else {
    // Emerald (#10b981) -> Amber (#f59e0b)
    const k = (clamped - 0.5) * 2;
    color.setRGB(
      0.063 + (0.961 - 0.063) * k,
      0.725 + (0.62 - 0.725) * k,
      0.506 + (0.043 - 0.506) * k,
    );
  }
  return color;
}

/** Creates a segment box connecting point A to point B with given width/depth. */
function createBeamSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  thicknessX: number,
  thicknessY: number,
  material: THREE.Material,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = Math.max(0.001, dir.length());
  const geom = new THREE.BoxGeometry(thicknessX, len, thicknessY);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

/** Creates a thin cylinder (cable hanger) connecting two 3D points. */
function createCableSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = Math.max(0.001, dir.length());
  const geom = new THREE.CylinderGeometry(radius, radius, len, 6, 1);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

export function SteelArch3DStage({
  paused = false,
  className,
}: SteelArch3DStageProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>("isometric");
  const [displayMode, setDisplayMode] = useState<DisplayModeKey>("solid");
  const [localPaused, setLocalPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasDraggedOnce, setHasDraggedOnce] = useState(false);

  const effectivePaused = paused || localPaused || prefersReducedMotion;
  const pausedRef = useRef(effectivePaused);
  const displayModeRef = useRef<DisplayModeKey>(displayMode);

  const orbitCurrentRef = useRef<OrbitTargetState>({ ...CAMERA_PRESETS.isometric });
  const orbitTargetRef = useRef<OrbitTargetState>({ ...CAMERA_PRESETS.isometric });
  const dragStateRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
    pointerId: number | null;
  }>({ active: false, lastX: 0, lastY: 0, pointerId: null });

  const applyDisplayModeFnRef = useRef<((mode: DisplayModeKey) => void) | null>(null);

  useEffect(() => {
    pausedRef.current = effectivePaused;
  }, [effectivePaused]);

  useEffect(() => {
    displayModeRef.current = displayMode;
    applyDisplayModeFnRef.current?.(displayMode);
  }, [displayMode]);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPresetKey) => {
    setCameraPreset(preset);
    orbitTargetRef.current = { ...CAMERA_PRESETS[preset] };
  }, []);

  const handleResetView = useCallback(() => {
    setCameraPreset("isometric");
    setDisplayMode("solid");
    orbitTargetRef.current = { ...CAMERA_PRESETS.isometric };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const glContext = renderer.getContext();
    if (!glContext) {
      renderer.dispose();
      setWebglUnavailable(true);
      return;
    }

    setWebglUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 420);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);

    // Clean studio lighting (authoritative engineering tone)
    const ambientLight = new THREE.AmbientLight(0xcbe8ff, 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xe0f7ff, 1.55);
    keyLight.position.set(8, 12, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
    rimLight.position.set(-9, 6, -7);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x10b981, 0.65, 22);
    fillLight.position.set(0, -2.5, 4);
    scene.add(fillLight);

    // Subtle blueprint grid floor beneath the bridge
    const gridFloor = new THREE.GridHelper(18, 36, 0x164e63, 0x0c2238);
    gridFloor.position.y = -0.78;
    const gridMats = Array.isArray(gridFloor.material) ? gridFloor.material : [gridFloor.material];
    for (const m of gridMats) {
      m.transparent = true;
      m.opacity = 0.42;
    }
    scene.add(gridFloor);

    // Bridge root assembly
    const bridgeGroup = new THREE.Group();
    scene.add(bridgeGroup);

    // Track materials/meshes for Solid / Wireframe / Heatmap mode switching
    const archSegments: Array<{ mesh: THREE.Mesh; baseColor: THREE.Color; heatFactor: number }> =
      [];
    const tieSegments: Array<{ mesh: THREE.Mesh; baseColor: THREE.Color; heatFactor: number }> = [];
    const crossBeamMeshes: Array<{
      mesh: THREE.Mesh;
      baseY: number;
      spanFactor: number;
      heatFactor: number;
    }> = [];
    const hangerMeshes: THREE.Mesh[] = [];
    const upperBracingMeshes: THREE.Mesh[] = [];

    // 1. Twin Parallel Parabolic Arch Ribs (BOX 800x600x35) along LEFT & RIGHT outer edges (z = ±HALF_WIDTH)
    //    Keeps the entire center roadway deck 100% open & unobstructed!
    const archSteps = 28;
    const archBaseColor = new THREE.Color(0x38bdf8);
    for (const side of [-1, 1] as const) {
      const zRib = side * HALF_WIDTH;
      for (let i = 0; i < archSteps; i++) {
        const x0 = -HALF_SPAN + (i / archSteps) * BRIDGE_SPAN;
        const x1 = -HALF_SPAN + ((i + 1) / archSteps) * BRIDGE_SPAN;
        const midX = (x0 + x1) * 0.5;
        const p0 = new THREE.Vector3(x0, DECK_Y + archHeightAt(x0), zRib);
        const p1 = new THREE.Vector3(x1, DECK_Y + archHeightAt(x1), zRib);

        // Axial thrust peaks near springing legs, crown deflection peaks near center
        const springingFactor = Math.abs(midX) / HALF_SPAN;
        const heatFactor = 0.25 + 0.72 * (1 - Math.abs(springingFactor - 0.5) * 0.8);

        const mat = new THREE.MeshStandardMaterial({
          color: archBaseColor.clone(),
          metalness: 0.62,
          roughness: 0.28,
          emissive: new THREE.Color(0x082f49),
          emissiveIntensity: 0.35,
        });

        const seg = createBeamSegment(p0, p1, 0.125, 0.115, mat);
        bridgeGroup.add(seg);
        archSegments.push({ mesh: seg, baseColor: archBaseColor.clone(), heatFactor });
      }
    }

    // 1b. Overhead Upper Portal & Lateral Wind-Bracing Struts (ikatan angin atas)
    //     Placed strictly above vehicle clearance zone (y > UPPER_CLEARANCE_Y)
    const upperBracingMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      metalness: 0.6,
      roughness: 0.32,
      emissive: new THREE.Color(0x0c4a6e),
      emissiveIntensity: 0.28,
    });
    const bracingStations: number[] = [];
    for (let x = -3.5; x <= 3.501; x += 1.0) {
      const yArch = DECK_Y + archHeightAt(x);
      if (yArch >= UPPER_CLEARANCE_Y) {
        bracingStations.push(x);
        const leftPt = new THREE.Vector3(x, yArch, -HALF_WIDTH);
        const rightPt = new THREE.Vector3(x, yArch, HALF_WIDTH);
        const portalStrut = createBeamSegment(leftPt, rightPt, 0.055, 0.055, upperBracingMat);
        bridgeGroup.add(portalStrut);
        upperBracingMeshes.push(portalStrut);
      }
    }
    // Diagonal X-wind bracing between adjacent overhead portal struts
    for (let i = 0; i < bracingStations.length - 1; i++) {
      const xA = bracingStations[i]!;
      const xB = bracingStations[i + 1]!;
      const yA = DECK_Y + archHeightAt(xA);
      const yB = DECK_Y + archHeightAt(xB);
      const aL = new THREE.Vector3(xA, yA, -HALF_WIDTH);
      const aR = new THREE.Vector3(xA, yA, HALF_WIDTH);
      const bL = new THREE.Vector3(xB, yB, -HALF_WIDTH);
      const bR = new THREE.Vector3(xB, yB, HALF_WIDTH);
      const diag1 = createBeamSegment(aL, bR, 0.032, 0.032, upperBracingMat);
      const diag2 = createBeamSegment(aR, bL, 0.032, 0.032, upperBracingMat);
      bridgeGroup.add(diag1, diag2);
      upperBracingMeshes.push(diag1, diag2);
    }

    // 2. Twin Outer Tie Girders (BOX 800x600x35) along z = ±HALF_WIDTH
    const tieSteps = 20;
    const tieBaseColor = new THREE.Color(0x0ea5e9);
    for (const side of [-1, 1] as const) {
      const z = side * HALF_WIDTH;
      for (let i = 0; i < tieSteps; i++) {
        const x0 = -HALF_SPAN + (i / tieSteps) * BRIDGE_SPAN;
        const x1 = -HALF_SPAN + ((i + 1) / tieSteps) * BRIDGE_SPAN;
        const midX = (x0 + x1) * 0.5;
        const spanFactor = Math.cos((midX / HALF_SPAN) * (Math.PI / 2));

        const mat = new THREE.MeshStandardMaterial({
          color: tieBaseColor.clone(),
          metalness: 0.58,
          roughness: 0.32,
          emissive: new THREE.Color(0x082f49),
          emissiveIntensity: 0.25,
        });
        const geom = new THREE.BoxGeometry(BRIDGE_SPAN / tieSteps + 0.005, 0.125, 0.11);
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.set(midX, DECK_Y, z);
        bridgeGroup.add(mesh);
        tieSegments.push({
          mesh,
          baseColor: tieBaseColor.clone(),
          heatFactor: Math.max(0.05, spanFactor),
        });
      }
    }

    // 3. 21 Crossbeams (WF 800x300x241 @ every 5m = 0.5 units) tucked beneath deck
    const crossBeamBaseColor = new THREE.Color(0x64748b);
    for (let i = 0; i <= 20; i++) {
      const x = -HALF_SPAN + (i / 20) * BRIDGE_SPAN;
      const spanFactor = Math.cos((x / HALF_SPAN) * (Math.PI / 2));
      const mat = new THREE.MeshStandardMaterial({
        color: crossBeamBaseColor.clone(),
        metalness: 0.52,
        roughness: 0.42,
      });
      const geom = new THREE.BoxGeometry(0.055, 0.085, DECK_WIDTH + 0.04);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(x, DECK_Y - 0.04, 0);
      bridgeGroup.add(mesh);
      crossBeamMeshes.push({
        mesh,
        baseY: DECK_Y - 0.04,
        spanFactor,
        heatFactor: Math.max(0.08, spanFactor),
      });
    }

    // 4. Longitudinal Stringers (WF 500x300x128 — 3 interior lines under deck slab)
    const stringerMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.48,
      roughness: 0.45,
    });
    for (const zFrac of [-0.32, 0, 0.32]) {
      const geom = new THREE.BoxGeometry(BRIDGE_SPAN, 0.045, 0.038);
      const mesh = new THREE.Mesh(geom, stringerMat);
      mesh.position.set(0, DECK_Y - 0.025, zFrac);
      bridgeGroup.add(mesh);
    }

    // 5. Open Clear Roadway Concrete Deck Slab (spanning clearly between twin ribs)
    const deckSegsX = 32;
    const deckGeom = new THREE.BoxGeometry(BRIDGE_SPAN, 0.036, DECK_WIDTH - 0.14, deckSegsX, 1, 2);
    const posAttr = deckGeom.attributes.position;
    const baseDeckY = new Float32Array(posAttr ? posAttr.count : 0);
    const deckColors = new Float32Array((posAttr ? posAttr.count : 0) * 3);
    if (posAttr) {
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        baseDeckY[i] = vy;
        const heat = Math.max(0, Math.cos((vx / HALF_SPAN) * (Math.PI / 2)));
        const c = computeHeatmapColor(heat);
        deckColors[i * 3] = c.r;
        deckColors[i * 3 + 1] = c.g;
        deckColors[i * 3 + 2] = c.b;
      }
      deckGeom.setAttribute("color", new THREE.BufferAttribute(deckColors, 3));
    }

    const deckSolidMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.22,
      roughness: 0.68,
      transparent: true,
      opacity: 0.9,
    });
    const deckHeatMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.25,
      roughness: 0.42,
      transparent: true,
      opacity: 0.94,
    });
    const deckMesh = new THREE.Mesh(deckGeom, deckSolidMat);
    deckMesh.position.y = DECK_Y + 0.032;
    bridgeGroup.add(deckMesh);

    // 5b. Subtle Roadway Lane Markings on the 100% open deck surface
    const laneMarkingMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.55,
    });
    const shoulderMarkingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
    });
    // Dashed centerline along z = 0
    for (let x = -HALF_SPAN + 0.45; x <= HALF_SPAN - 0.45; x += 0.65) {
      const dashGeom = new THREE.BoxGeometry(0.32, 0.004, 0.022);
      const dash = new THREE.Mesh(dashGeom, laneMarkingMat);
      dash.position.set(x, DECK_Y + 0.052, 0);
      bridgeGroup.add(dash);
    }
    // Outer shoulder lane lines
    for (const side of [-1, 1] as const) {
      const edgeGeom = new THREE.BoxGeometry(BRIDGE_SPAN - 0.2, 0.004, 0.016);
      const edgeLine = new THREE.Mesh(edgeGeom, shoulderMarkingMat);
      edgeLine.position.set(0, DECK_Y + 0.052, side * (HALF_WIDTH - 0.14));
      bridgeGroup.add(edgeLine);
    }

    // 6. Outer-Edge Vertical Cable Hangers ONLY along BOTH outer planes (z = ±HALF_WIDTH)
    //    ZERO hangers or poles ever cross into the center roadway!
    const hangerMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      metalness: 0.78,
      roughness: 0.18,
      emissive: new THREE.Color(0x0369a1),
      emissiveIntensity: 0.24,
    });
    for (const side of [-1, 1] as const) {
      const zEdge = side * HALF_WIDTH;
      for (let i = 1; i <= 19; i++) {
        const xNode = -HALF_SPAN + (i / 20) * BRIDGE_SPAN;
        const yArch = DECK_Y + archHeightAt(xNode);
        if (yArch < 0.16) continue;

        const topNode = new THREE.Vector3(xNode, yArch - 0.03, zEdge);
        const bottomNode = new THREE.Vector3(xNode, DECK_Y + 0.05, zEdge);

        const hanger = createCableSegment(bottomNode, topNode, 0.013, hangerMat);
        bridgeGroup.add(hanger);
        hangerMeshes.push(hanger);
      }
    }

    // 7. Abutment Pedestals + LRB/LUD Bearing Accents at x = ±HALF_SPAN
    const abutmentMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.3,
      roughness: 0.72,
    });
    const bearingMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.45,
      roughness: 0.3,
      emissive: new THREE.Color(0x047857),
      emissiveIntensity: 0.45,
    });

    for (const endSign of [-1, 1] as const) {
      const x = endSign * (HALF_SPAN + 0.18);
      const pedGeom = new THREE.BoxGeometry(0.55, 0.72, DECK_WIDTH + 0.35);
      const ped = new THREE.Mesh(pedGeom, abutmentMat);
      ped.position.set(x, -0.42, 0);
      bridgeGroup.add(ped);

      for (const side of [-1, 1] as const) {
        const bearingGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.07, 12);
        const bearing = new THREE.Mesh(bearingGeom, bearingMat);
        bearing.position.set(endSign * HALF_SPAN, -0.05, side * HALF_WIDTH);
        bridgeGroup.add(bearing);
      }
    }

    // 8. Moving Live-Load Pulse Orbs along the open 2-lane roadway
    const loadPulseGeom = new THREE.SphereGeometry(0.062, 12, 12);
    const loadPulseMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.9,
    });
    const loadPulseA = new THREE.Mesh(loadPulseGeom, loadPulseMat);
    const loadPulseB = new THREE.Mesh(loadPulseGeom, loadPulseMat);
    loadPulseA.position.set(0, DECK_Y + 0.12, 0.24);
    loadPulseB.position.set(-2.5, DECK_Y + 0.12, -0.24);
    bridgeGroup.add(loadPulseA, loadPulseB);

    const applyMode = (mode: DisplayModeKey): void => {
      const isWire = mode === "wireframe";
      const isHeat = mode === "heatmap";

      for (const entry of archSegments) {
        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.wireframe = isWire;
        if (isHeat) {
          mat.color.copy(computeHeatmapColor(entry.heatFactor));
          mat.emissive.copy(computeHeatmapColor(entry.heatFactor));
          mat.emissiveIntensity = 0.25;
        } else {
          mat.color.copy(entry.baseColor);
          mat.emissive.setHex(0x082f49);
          mat.emissiveIntensity = 0.35;
        }
      }

      for (const entry of tieSegments) {
        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.wireframe = isWire;
        if (isHeat) {
          mat.color.copy(computeHeatmapColor(entry.heatFactor));
          mat.emissive.copy(computeHeatmapColor(entry.heatFactor));
          mat.emissiveIntensity = 0.22;
        } else {
          mat.color.copy(entry.baseColor);
          mat.emissive.setHex(0x082f49);
          mat.emissiveIntensity = 0.25;
        }
      }

      for (const entry of crossBeamMeshes) {
        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.wireframe = isWire;
        mat.color.copy(isHeat ? computeHeatmapColor(entry.heatFactor) : crossBeamBaseColor);
      }

      stringerMat.wireframe = isWire;
      hangerMat.wireframe = isWire;
      upperBracingMat.wireframe = isWire;
      laneMarkingMat.visible = !isWire;
      shoulderMarkingMat.visible = !isWire;
      deckSolidMat.wireframe = isWire;
      deckHeatMat.wireframe = isWire;
      deckMesh.material = isHeat ? deckHeatMat : deckSolidMat;
      void upperBracingMeshes;
    };

    applyDisplayModeFnRef.current = applyMode;
    applyMode(displayModeRef.current);

    // ResizeObserver for crisp container fitting
    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width <= 0 || rect.height <= 0 || !renderer) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let simClock = 0;

    const renderFrame = (now: number): void => {
      rafId = window.requestAnimationFrame(renderFrame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const isPlaying = !pausedRef.current;
      if (isPlaying) {
        simClock += dt;
        if (!dragStateRef.current.active) {
          orbitTargetRef.current.azimuth += dt * 0.14;
        }
      }

      // Smooth lerp toward target orbit camera
      const lerpAlpha = 1 - Math.exp(-dt * 7.5);
      const cur = orbitCurrentRef.current;
      const tgt = orbitTargetRef.current;
      cur.azimuth += (tgt.azimuth - cur.azimuth) * lerpAlpha;
      cur.polar += (tgt.polar - cur.polar) * lerpAlpha;
      cur.radius += (tgt.radius - cur.radius) * lerpAlpha;
      cur.targetY += (tgt.targetY - cur.targetY) * lerpAlpha;

      const sinPolar = Math.sin(cur.polar);
      camera.position.set(
        cur.radius * sinPolar * Math.sin(cur.azimuth),
        cur.targetY + cur.radius * Math.cos(cur.polar),
        cur.radius * sinPolar * Math.cos(cur.azimuth),
      );
      camera.lookAt(0, cur.targetY, 0);

      // Gentle sinusoidal live-load breathing deflection & moving load pulses
      const breathe = isPlaying ? Math.sin(simClock * 1.9) * 0.055 : 0;
      const deflScale = displayModeRef.current === "heatmap" ? 1.85 : 1.0;

      if (posAttr) {
        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i);
          const spanProfile = Math.cos((vx / HALF_SPAN) * (Math.PI / 2));
          const sag = -Math.max(0, spanProfile) * (0.04 + breathe * 0.5) * deflScale;
          posAttr.setY(i, (baseDeckY[i] ?? 0) + sag);
        }
        posAttr.needsUpdate = true;
      }

      for (const cb of crossBeamMeshes) {
        cb.mesh.position.y =
          cb.baseY - Math.max(0, cb.spanFactor) * (0.04 + breathe * 0.5) * deflScale;
      }

      if (isPlaying) {
        const tA = ((simClock * 0.24) % 1) * BRIDGE_SPAN - HALF_SPAN;
        const tB = (((simClock * 0.24 + 0.5) % 1) * -1 + 0.5) * BRIDGE_SPAN;
        loadPulseA.position.x = tA;
        loadPulseB.position.x = tB;
        loadPulseA.visible = true;
        loadPulseB.visible = true;
      } else {
        loadPulseA.position.x = 0;
        loadPulseB.position.x = -2.2;
      }

      renderer?.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      applyDisplayModeFnRef.current = null;

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            mat.dispose();
          }
        }
      });
      deckSolidMat.dispose();
      deckHeatMat.dispose();
      gridFloor.geometry.dispose();
      for (const m of gridMats) {
        m.dispose();
      }
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      pointerId: e.pointerId,
    };
    setIsDragging(true);
    setHasDraggedOnce(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    const dy = e.clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;

    orbitTargetRef.current.azimuth -= dx * 0.008;
    orbitTargetRef.current.polar = Math.max(
      0.18,
      Math.min(1.52, orbitTargetRef.current.polar - dy * 0.006),
    );
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>): void => {
    if (dragStateRef.current.pointerId === e.pointerId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = null;
      setIsDragging(false);
    }
  };

  if (webglUnavailable) {
    return (
      <div
        className={cn(
          "relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-xl border border-cyan-500/25 bg-[#06101f]/90 p-4",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
            3D TIED ARCH · FALLBACK STATIS
          </span>
          <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
            L = 100 m · f = 20 m
          </span>
        </div>
        <div className="my-3 aspect-video overflow-hidden rounded-lg border border-cyan-500/20 bg-[#040a16]">
          <SteelArchBlueprintFallbackSvg
            ariaLabel="Skema Blueprint Jembatan Pelengkung Baja Bentang 100 Meter"
            className="h-full w-full"
          />
        </div>
        <p className="text-[11px] text-slate-400">
          WebGL tidak aktif di peramban ini — menampilkan skema blueprint parabolik Model 4 (δ =
          7,028 cm &lt; L/800 = 12,5 cm).
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex min-h-[320px] w-full flex-col overflow-hidden rounded-xl border border-cyan-500/25 bg-radial from-[#0a1b33]/90 via-[#060f1e]/95 to-[#040914] shadow-2xl shadow-black/50 sm:min-h-[380px]",
        className,
      )}
    >
      {/* Subtle Radial Cyan Backlight Glow behind the 3D Bridge */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_48%_at_50%_46%,rgba(34,211,238,0.18),rgba(16,185,129,0.06)_52%,transparent_78%)] transition-opacity duration-700",
          effectivePaused ? "opacity-55" : "animate-pulse opacity-90",
        )}
      />

      {/* Top engineering HUD */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#050c18]/85 px-3 py-1 backdrop-blur-md">
          <span
            className={cn(
              "size-2 rounded-full",
              effectivePaused
                ? "bg-slate-400"
                : "animate-pulse bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.95)]",
            )}
          />
          <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-200 uppercase">
            3D TIED ARCH · L=100M · F=20M · TWIN RIB
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {/* Interactive Drag Micro-Cue Pill (fades gently after first drag) */}
          <span
            className={cn(
              "pointer-events-none hidden items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-100 backdrop-blur-md transition-opacity duration-500 sm:inline-flex",
              hasDraggedOnce ? "opacity-40" : "opacity-95",
            )}
          >
            <span aria-hidden="true">🖱️</span>
            <span>Seret untuk Putar 3D</span>
          </span>

          <button
            type="button"
            onClick={() => setLocalPaused((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cyan-400/30 bg-[#050c18]/85 px-3 py-1 font-mono text-[10px] font-semibold text-cyan-200 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-cyan-300/70 hover:bg-cyan-500/15 hover:shadow-[0_0_16px_-4px_rgba(34,211,238,0.4)] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]"
          >
            {effectivePaused ? (
              <>
                <PlayIcon className="size-3 text-emerald-300" aria-hidden="true" />
                <span>Putar 3D</span>
              </>
            ) : (
              <>
                <PauseIcon className="size-3 text-cyan-300" aria-hidden="true" />
                <span>Jeda 3D</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Three.js Canvas (drag-to-orbit, scroll-free!) */}
      <div
        ref={containerRef}
        role="img"
        aria-label="Model 3D interaktif Jembatan Pelengkung Baja Twin-Rib bentang 100 meter tinggi busur 20 meter"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "relative z-1 h-[320px] w-full flex-1 touch-pan-y select-none sm:h-[380px]",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
      />

      {/* Heatmap Legend when active */}
      {displayMode === "heatmap" ? (
        <div className="pointer-events-none absolute right-3 bottom-14 z-10 flex items-center gap-2 rounded-lg border border-cyan-500/25 bg-[#050c18]/85 px-2.5 py-1.5 backdrop-blur-md">
          <span className="font-mono text-[9px] text-cyan-300">0 mm</span>
          <div className="h-1.5 w-20 rounded-full bg-linear-to-r from-cyan-400 via-emerald-400 to-amber-400" />
          <span className="font-mono text-[9px] text-amber-300">−70,3 mm</span>
        </div>
      ) : null}

      {/* Tactile Bottom Glass Controls Pill Bar */}
      <div className="absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-full border border-cyan-500/25 bg-[#050c18]/88 p-1 backdrop-blur-md">
          <span className="inline-flex items-center gap-1 px-2 font-mono text-[9px] text-slate-400 uppercase">
            <CameraIcon className="size-3 text-cyan-400" aria-hidden="true" />
            Kamera
          </span>
          {(
            [
              ["isometric", "Isometrik"],
              ["side", "Samping"],
              ["top", "Atas"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectPreset(key)}
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                cameraPreset === key
                  ? "bg-cyan-400/25 text-cyan-100 shadow-[0_0_14px_-3px_rgba(34,211,238,0.5)] ring-1 ring-cyan-400/70"
                  : "text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-100",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-full border border-cyan-500/25 bg-[#050c18]/88 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setDisplayMode("solid")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
              displayMode === "solid"
                ? "bg-cyan-400/25 text-cyan-100 shadow-[0_0_14px_-3px_rgba(34,211,238,0.5)] ring-1 ring-cyan-400/70"
                : "text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-100",
            )}
          >
            <BoxIcon className="size-3" aria-hidden="true" />
            <span>Solid</span>
          </button>
          <button
            type="button"
            onClick={() => setDisplayMode("wireframe")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
              displayMode === "wireframe"
                ? "bg-sky-400/25 text-sky-100 shadow-[0_0_14px_-3px_rgba(56,189,248,0.5)] ring-1 ring-sky-400/70"
                : "text-slate-400 hover:bg-sky-500/10 hover:text-sky-100",
            )}
          >
            <Grid3x3Icon className="size-3" aria-hidden="true" />
            <span>Wireframe</span>
          </button>
          <button
            type="button"
            onClick={() => setDisplayMode("heatmap")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
              displayMode === "heatmap"
                ? "bg-amber-400/25 text-amber-100 shadow-[0_0_14px_-3px_rgba(245,158,11,0.5)] ring-1 ring-amber-400/70"
                : "text-slate-400 hover:bg-amber-500/10 hover:text-amber-100",
            )}
          >
            <FlameIcon className="size-3" aria-hidden="true" />
            <span>Heatmap</span>
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset tampilan kamera"
            aria-label="Reset tampilan kamera 3D"
            className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-slate-400 transition-all hover:bg-cyan-500/15 hover:text-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.95]"
          >
            <RotateCcwIcon className="size-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default SteelArch3DStage;
