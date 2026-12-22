import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AnomalyResult,
  CrateState,
  ShelfState,
  StageId,
  WarehouseSnapshot,
} from '../data/warehouseData';
import { HoverTarget } from '../state/useWarehouseStore';
import { ProceduralTextureLibrary } from './textures';
import {
  AnimatedRopeHandle,
  CrateMeshHandle,
  RowBoxHandle,
  ShelfMeshHandle,
  buildCrateModel,
  buildDependencyArrowGroup,
  buildForeignKeyRope,
  buildRowBoxesForShelf,
  buildShelfModel,
  buildWarehouseEnvironment,
  disposeObjectSubtree,
} from './models';

interface WarehouseCanvasProps {
  stage: StageId;
  shelves: ShelfState[];
  crates: CrateState[];
  snapshot: WarehouseSnapshot;
  theme: 'light' | 'dark';
  dependencyLens: boolean;
  hoveredEntity: HoverTarget | null;
  selectedEntity: HoverTarget | null;
  focusShelfCmd: { shelfId: string | 'all'; nonce: number };
  unpackPulseNonce: number;
  activeAnomaly: (AnomalyResult & { nonce: number }) | null;
  onHoverEntity: (target: HoverTarget | null) => void;
  onSelectEntity: (target: HoverTarget | null) => void;
  onMoveCrate: (crateId: string, targetShelfId: string, targetIsUnpackBay: boolean) => boolean;
}

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.68);
const _planeHit = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function detectLowEndDevice(): boolean {
  try {
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    return cores <= 4 || mem <= 4;
  } catch {
    return false;
  }
}

function detectReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  } catch {
    return false;
  }
}

export const WarehouseCanvas: React.FC<WarehouseCanvasProps> = ({
  stage,
  shelves,
  crates,
  snapshot,
  theme,
  dependencyLens,
  hoveredEntity,
  selectedEntity,
  focusShelfCmd,
  unpackPulseNonce,
  activeAnomaly,
  onHoverEntity,
  onSelectEntity,
  onMoveCrate,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Latest props & callbacks kept in refs so WebGL scene never tears down on React state changes
  const propsRef = useRef({
    stage,
    shelves,
    crates,
    snapshot,
    theme,
    dependencyLens,
    hoveredEntity,
    selectedEntity,
    activeAnomaly,
    onHoverEntity,
    onSelectEntity,
    onMoveCrate,
  });
  propsRef.current = {
    stage,
    shelves,
    crates,
    snapshot,
    theme,
    dependencyLens,
    hoveredEntity,
    selectedEntity,
    activeAnomaly,
    onHoverEntity,
    onSelectEntity,
    onMoveCrate,
  };

  // Scene-level mutable handles managed imperatively
  const sceneCtrlRef = useRef<{
    rebuildDynamicWorld: () => void;
    updateLensArrows: (activeCrateId?: string | null) => void;
    triggerCameraFocus: (shelfId: string | 'all') => void;
    triggerPulseAnimation: () => void;
    triggerAnomalyEffect: (anomaly: AnomalyResult) => void;
    updateEnvironmentTheme: (darkMode: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isLowEnd = detectLowEndDevice();
    const prefersReducedMotion = detectReducedMotion();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable on this browser. You can still use the live Database View tables.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const maxDpr = isSoftwareGl ? 1 : isLowEnd ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initDark = propsRef.current.theme === 'dark';
    const bgHex = initDark ? 0x0b1120 : 0xf1f5f9;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.032);

    // Procedural Studio IBL for metallic Gold Key Plates & steel racks
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 7.6, 10.6);
    renderer.setSize(width, height, false);

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x475569, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    keyLight.position.set(7, 12, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    const d = 10;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    rimLight.position.set(-8, 6, -9);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
    controls.dampingFactor = 0.08;
    controls.minDistance = 4.2;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minPolarAngle = 0.18;
    controls.target.set(0, 0.65, 0.2);
    controls.update();

    const texLib = new ProceduralTextureLibrary(renderer.capabilities.getMaxAnisotropy());

    // Root sub-groups for clean disposal
    const envGroup = new THREE.Group();
    const shelvesGroup = new THREE.Group();
    const cratesGroup = new THREE.Group();
    const rowsGroup = new THREE.Group();
    const ropesGroup = new THREE.Group();
    const lensGroup = new THREE.Group();
    scene.add(envGroup, shelvesGroup, cratesGroup, rowsGroup, ropesGroup, lensGroup);

    let shelfHandles: ShelfMeshHandle[] = [];
    let crateHandles: CrateMeshHandle[] = [];
    let rowHandles: RowBoxHandle[] = [];
    let ropeHandles: AnimatedRopeHandle[] = [];

    // Camera transition state
    let camTransitionActive = false;
    const camTargetPos = new THREE.Vector3(0, 7.6, 10.6);
    const camTargetLook = new THREE.Vector3(0, 0.65, 0.2);

    controls.addEventListener('start', () => {
      camTransitionActive = false;
      markActive();
    });
    controls.addEventListener('change', () => {
      markActive();
    });

    // Interaction & Dragging state
    const raycaster = new THREE.Raycaster();
    let draggedCrate: CrateMeshHandle | null = null;
    let dragOffset = new THREE.Vector3();
    let pointerDownClient = { x: 0, y: 0 };
    let hasMovedBeyondClick = false;
    let candidateDropShelfId: string | null = null;
    let candidateIsUnpackBay = false;
    let bounceBackCrate: { handle: CrateMeshHandle; until: number } | null = null;
    let pulseEndTime = 0;
    let anomalyTimerEnd = 0;
    let activeAnomalyMode: AnomalyResult['effectMode'] | null = null;
    let activeAnomalyShelves: string[] = [];
    let lastHoverCheck = 0;

    // Phase 4B-lite loop pacing state (not on-demand: keeps loop alive, caps idle at <=30 fps)
    let frameId = 0;
    let disposed = false;
    let paused = typeof document !== 'undefined' ? document.hidden : false;
    let lastActivityTime = performance.now();
    let lastRenderTime = 0;
    let lastTickTime = -1;
    let needsImmediateRender = true;
    let moveRafId = 0;
    let pendingPointerMove: { clientX: number; clientY: number; isPrimary: boolean } | null = null;
    const clock = new THREE.Clock();

    function cancelPendingTick() {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      frameId = 0;
    }

    function markActive() {
      lastActivityTime = performance.now();
      needsImmediateRender = true;
    }

    function rebuildEnv(darkMode: boolean) {
      disposeObjectSubtree(envGroup);
      envGroup.clear();
      envGroup.add(buildWarehouseEnvironment(texLib, darkMode));
      const newBg = darkMode ? 0x0b1120 : 0xf1f5f9;
      (scene.background as THREE.Color).setHex(newBg);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(newBg);
      }
    }

    function updateLensArrows(focusCrateId?: string | null) {
      disposeObjectSubtree(lensGroup);
      lensGroup.clear();

      const { stage: st, dependencyLens: lensOn, crates: curCrates, snapshot: snap } = propsRef.current;

      // Always highlight the Stage 3 transitive chain in RED until resolved, or show Dependency Lens arrows when enabled/dragging
      const showTransitive = st === 3 && snap.transitiveChainActive;
      if (showTransitive) {
        const orderIdCrate = crateHandles.find((c) => c.shelfId === 'Orders' && c.attrName === 'OrderID');
        const custNameCrate = crateHandles.find((c) => c.shelfId === 'Orders' && c.attrName === 'CustomerName');
        const custCityCrate = crateHandles.find((c) => c.shelfId === 'Orders' && c.attrName === 'CustomerCity');
        if (orderIdCrate && custNameCrate && custCityCrate) {
          lensGroup.add(
            buildDependencyArrowGroup(orderIdCrate.group.position, custNameCrate.group.position, 0xef4444, 0.55),
          );
          lensGroup.add(
            buildDependencyArrowGroup(custNameCrate.group.position, custCityCrate.group.position, 0xef4444, 0.65),
          );
        }
      }

      const targetCrateId = focusCrateId ?? draggedCrate?.crateId ?? propsRef.current.hoveredEntity?.crateId ?? propsRef.current.selectedEntity?.crateId;
      if (!lensOn && !draggedCrate) return;

      const cratesToInspect = targetCrateId
        ? crateHandles.filter((c) => c.crateId === targetCrateId)
        : crateHandles.filter((c) => {
            const cState = curCrates.find((x) => x.id === c.crateId);
            return cState && (c.attrName === 'ProductName' || c.attrName === 'UnitPrice' || c.attrName === 'OrderDate' || c.attrName === 'CustomerName' || c.attrName === 'CustomerCity' || c.attrName === 'Qty');
          });

      for (const ch of cratesToInspect) {
        const shelfCrates = crateHandles.filter((other) => other.shelfId === ch.shelfId);
        const orderIdKey = shelfCrates.find((other) => other.attrName === 'OrderID');
        const prodIdKey = shelfCrates.find((other) => other.attrName === 'ProductID');
        const custIdKey = shelfCrates.find((other) => other.attrName === 'CustomerID');

        // Partial vs full dependency coloring
        if (ch.attrName === 'ProductName' || ch.attrName === 'UnitPrice') {
          if (prodIdKey && prodIdKey.crateId !== ch.crateId) {
            const isPartial = Boolean(orderIdKey);
            lensGroup.add(
              buildDependencyArrowGroup(
                ch.group.position,
                prodIdKey.group.position,
                isPartial ? 0xf59e0b : 0x10b981,
                0.7,
              ),
            );
          }
        } else if (ch.attrName === 'OrderDate') {
          if (orderIdKey) {
            const isPartial = Boolean(prodIdKey);
            lensGroup.add(
              buildDependencyArrowGroup(
                ch.group.position,
                orderIdKey.group.position,
                isPartial ? 0xf59e0b : 0x10b981,
                0.7,
              ),
            );
          }
        } else if (ch.attrName === 'CustomerName' || ch.attrName === 'CustomerCity') {
          if (custIdKey && ch.shelfId === 'Customers') {
            lensGroup.add(
              buildDependencyArrowGroup(ch.group.position, custIdKey.group.position, 0x10b981, 0.65),
            );
          } else if (orderIdKey && ch.shelfId === 'OrderLines') {
            lensGroup.add(
              buildDependencyArrowGroup(ch.group.position, orderIdKey.group.position, 0xf59e0b, 0.78),
            );
          }
        } else if (ch.attrName === 'Qty') {
          if (orderIdKey) {
            lensGroup.add(
              buildDependencyArrowGroup(ch.group.position, orderIdKey.group.position, 0x10b981, 0.75),
            );
          }
          if (prodIdKey) {
            lensGroup.add(
              buildDependencyArrowGroup(ch.group.position, prodIdKey.group.position, 0x10b981, 0.75),
            );
          }
        }
      }
    }

    function rebuildDynamicWorld() {
      const {
        shelves: curShelves,
        crates: curCrates,
        snapshot: curSnap,
        theme: curTheme,
        hoveredEntity: curHover,
        selectedEntity: curSelect,
      } = propsRef.current;
      const darkMode = curTheme === 'dark';

      disposeObjectSubtree(shelvesGroup);
      disposeObjectSubtree(cratesGroup);
      disposeObjectSubtree(rowsGroup);
      disposeObjectSubtree(ropesGroup);
      shelvesGroup.clear();
      cratesGroup.clear();
      rowsGroup.clear();
      ropesGroup.clear();

      shelfHandles = [];
      crateHandles = [];
      rowHandles = [];
      ropeHandles = [];

      const cratePositionsById = new Map<string, THREE.Vector3>();

      for (const shelf of curShelves) {
        const shelfCrates = curCrates.filter((c) => c.shelfId === shelf.id);
        const tableData = curSnap.tables.find((t) => t.shelfId === shelf.id);
        const isShelfHighlighted =
          curHover?.shelfId === shelf.id || curSelect?.shelfId === shelf.id;

        const shelfHandle = buildShelfModel(
          shelf,
          tableData,
          shelfCrates.length,
          texLib,
          darkMode,
          isShelfHighlighted,
        );
        shelvesGroup.add(shelfHandle.group);
        shelfHandles.push(shelfHandle);

        // Build Crates on this shelf
        shelfCrates.forEach((crate, idx) => {
          const colMeta = tableData?.columns.find((col) => col.crateId === crate.id);
          const role: 'pk' | 'fk' | 'normal' | 'problem' | 'fixed' = crate.crammed || colMeta?.isProblem
            ? 'problem'
            : colMeta?.isPk
              ? 'pk'
              : colMeta?.isFk
                ? 'fk'
                : propsRef.current.stage === 3 && !curSnap.transitiveChainActive
                  ? 'fixed'
                  : 'normal';

          const slotPos = shelfHandle.crateSlotPositions[idx] ?? new THREE.Vector3(shelf.position[0], 0.6, shelf.position[2]);
          const isCrateHighlighted =
            curHover?.crateId === crate.id ||
            curSelect?.crateId === crate.id ||
            (curHover?.attrName !== undefined && curHover.attrName === crate.name);

          const crateHandle = buildCrateModel(crate, role, slotPos, texLib, isCrateHighlighted);
          cratesGroup.add(crateHandle.group);
          crateHandles.push(crateHandle);
          cratePositionsById.set(crate.id, slotPos.clone());
        });

        // Build Row Boxes on lower shelf deck
        const hoveredRowKey = curHover?.type === 'row' ? curHover.rowKey : undefined;
        const rBoxes = buildRowBoxesForShelf(shelf, tableData, texLib, hoveredRowKey);
        for (const rb of rBoxes) {
          rowsGroup.add(rb.group);
          rowHandles.push(rb);
        }
      }

      // Build Foreign Key animated ropes
      curSnap.foreignKeys.forEach((fk, idx) => {
        const fromPos = cratePositionsById.get(fk.fromCrateId);
        const targetShelf = curShelves.find((s) => s.id === fk.toShelfId);
        if (fromPos && targetShelf) {
          const rope = buildForeignKeyRope(fk, fromPos, targetShelf, idx);
          ropesGroup.add(rope.tubeMesh, rope.beadMesh);
          ropeHandles.push(rope);
        }
      });

      updateLensArrows();
    }

    function triggerCameraFocus(shelfId: string | 'all') {
      const curShelves = propsRef.current.shelves;
      if (shelfId === 'all' || curShelves.length === 0) {
        if (curShelves.length === 1) {
          camTargetLook.set(curShelves[0].position[0], 0.7, curShelves[0].position[2]);
          camTargetPos.set(curShelves[0].position[0], 4.8, curShelves[0].position[2] + 6.4);
        } else if (curShelves.length === 2) {
          camTargetLook.set(0.3, 0.7, 0.2);
          camTargetPos.set(0.3, 5.8, 8.6);
        } else {
          camTargetLook.set(0, 0.65, 0.1);
          camTargetPos.set(0, 7.8, 10.8);
        }
      } else {
        const target = curShelves.find((s) => s.id === shelfId);
        if (target) {
          camTargetLook.set(target.position[0], 0.85, target.position[2]);
          camTargetPos.set(target.position[0], 4.3, target.position[2] + 5.6);
        }
      }
      if (prefersReducedMotion) {
        camera.position.copy(camTargetPos);
        controls.target.copy(camTargetLook);
        controls.update();
        camTransitionActive = false;
      } else {
        camTransitionActive = true;
      }
    }

    rebuildEnv(initDark);
    rebuildDynamicWorld();
    triggerCameraFocus('all');

    // Pre-warm shaders on hardware WebGL
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    sceneCtrlRef.current = {
      rebuildDynamicWorld: () => {
        rebuildDynamicWorld();
        markActive();
      },
      updateLensArrows: (activeCrateId) => {
        updateLensArrows(activeCrateId);
        markActive();
      },
      triggerCameraFocus: (shelfId) => {
        triggerCameraFocus(shelfId);
        markActive();
      },
      triggerPulseAnimation: () => {
        if (!prefersReducedMotion) {
          pulseEndTime = performance.now() + 650;
          markActive();
        }
      },
      triggerAnomalyEffect: (anomaly) => {
        if (!prefersReducedMotion) {
          activeAnomalyMode = anomaly.effectMode;
          activeAnomalyShelves = anomaly.highlightShelfIds;
          anomalyTimerEnd = performance.now() + 2600;
          markActive();
        }
      },
      updateEnvironmentTheme: (darkMode) => {
        rebuildEnv(darkMode);
        rebuildDynamicWorld();
        markActive();
      },
    };

    // Pointer Events (handles both mouse and touch smoothly!)
    function updatePointerNdc(clientX: number, clientY: number) {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    function findNearestDropShelf(worldPos: THREE.Vector3): { shelfId: string | null; isUnpackBay: boolean } {
      let bestId: string | null = null;
      let bestDist = 2.6;
      let bestUnpack = false;

      for (const sh of shelfHandles) {
        if (sh.unpackBayMesh) {
          sh.unpackBayMesh.getWorldPosition(_vec3A);
          const distBay = Math.hypot(worldPos.x - _vec3A.x, worldPos.z - _vec3A.z);
          if (distBay < 1.6) {
            return { shelfId: sh.shelfId, isUnpackBay: true };
          }
        }
        sh.group.getWorldPosition(_vec3B);
        const dist = Math.hypot(worldPos.x - _vec3B.x, worldPos.z - _vec3B.z);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = sh.shelfId;
          bestUnpack = false;
        }
      }
      return { shelfId: bestId, isUnpackBay: bestUnpack };
    }

    function highlightDropPads(activeShelfId: string | null, isUnpackBay: boolean) {
      for (const sh of shelfHandles) {
        const isTarget = draggedCrate && sh.shelfId === activeShelfId && !isUnpackBay;
        sh.dropPadMat.color.setHex(
          isTarget ? 0x10b981 : draggedCrate ? 0x38bdf8 : propsRef.current.theme === 'dark' ? 0x1e293b : 0xdbeafe,
        );
        sh.dropPadMat.opacity = isTarget ? 0.72 : draggedCrate ? 0.42 : 0.26;
        if (sh.unpackBayMat) {
          sh.unpackBayMat.emissiveIntensity = draggedCrate && isUnpackBay ? 0.95 : 0.38;
        }
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      markActive();
      if (!e.isPrimary) return;
      updatePointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointerNdc, camera);

      const hitTargets = crateHandles.map((c) => c.hitMesh);
      const crateHits = raycaster.intersectObjects(hitTargets, false);

      if (crateHits.length > 0) {
        const hitObj = crateHits[0].object;
        const found = crateHandles.find((c) => c.hitMesh === hitObj);
        if (found) {
          draggedCrate = found;
          pointerDownClient = { x: e.clientX, y: e.clientY };
          hasMovedBeyondClick = false;
          controls.enabled = false;
          renderer.domElement.setPointerCapture(e.pointerId);
          renderer.domElement.style.cursor = 'grabbing';

          if (raycaster.ray.intersectPlane(_dragPlane, _planeHit)) {
            dragOffset.copy(found.group.position).sub(_planeHit);
          } else {
            dragOffset.set(0, 0, 0);
          }
          found.group.position.y += 0.36;
          updateLensArrows(found.crateId);
          highlightDropPads(null, false);
          return;
        }
      }

      // Check click on row boxes or shelf signs for inspection
      const rowMeshes = rowHandles.map((r) => r.mesh);
      const rowHits = raycaster.intersectObjects(rowMeshes, false);
      if (rowHits.length > 0) {
        const ud = rowHits[0].object.userData;
        propsRef.current.onSelectEntity({
          type: 'row',
          shelfId: ud.shelfId,
          rowKey: ud.rowKey,
        });
      }
    };

    const flushPointerMove = () => {
      moveRafId = 0;
      const ev = pendingPointerMove;
      pendingPointerMove = null;
      if (!ev || disposed || paused) return;

      if (draggedCrate && ev.isPrimary) {
        const dx = ev.clientX - pointerDownClient.x;
        const dy = ev.clientY - pointerDownClient.y;
        if (Math.hypot(dx, dy) > 6) {
          hasMovedBeyondClick = true;
        }

        updatePointerNdc(ev.clientX, ev.clientY);
        raycaster.setFromCamera(_pointerNdc, camera);
        if (raycaster.ray.intersectPlane(_dragPlane, _planeHit)) {
          draggedCrate.group.position.x = THREE.MathUtils.clamp(_planeHit.x + dragOffset.x, -8, 8);
          draggedCrate.group.position.z = THREE.MathUtils.clamp(_planeHit.z + dragOffset.z, -5.5, 5.5);
          draggedCrate.group.position.y = 0.96;

          const nearest = findNearestDropShelf(draggedCrate.group.position);
          candidateDropShelfId = nearest.shelfId;
          candidateIsUnpackBay = nearest.isUnpackBay;
          highlightDropPads(candidateDropShelfId, candidateIsUnpackBay);
        }
        return;
      }

      // Throttled hover raycast (50ms)
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      updatePointerNdc(ev.clientX, ev.clientY);
      raycaster.setFromCamera(_pointerNdc, camera);

      const crateHits = raycaster.intersectObjects(
        crateHandles.map((c) => c.hitMesh),
        false,
      );
      if (crateHits.length > 0) {
        const ud = crateHits[0].object.userData;
        renderer.domElement.style.cursor = 'grab';
        propsRef.current.onHoverEntity({
          type: 'crate',
          crateId: ud.crateId,
          shelfId: ud.shelfId,
          attrName: ud.attrName,
        });
        return;
      }

      const rowHits = raycaster.intersectObjects(
        rowHandles.map((r) => r.mesh),
        false,
      );
      if (rowHits.length > 0) {
        const ud = rowHits[0].object.userData;
        renderer.domElement.style.cursor = 'pointer';
        propsRef.current.onHoverEntity({
          type: 'row',
          shelfId: ud.shelfId,
          rowKey: ud.rowKey,
        });
        return;
      }

      renderer.domElement.style.cursor = 'default';
      if (propsRef.current.hoveredEntity !== null) {
        propsRef.current.onHoverEntity(null);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      markActive();
      pendingPointerMove = { clientX: e.clientX, clientY: e.clientY, isPrimary: e.isPrimary };
      if (moveRafId === 0) {
        moveRafId = requestAnimationFrame(flushPointerMove);
      }
    };

    const onWheelOrTouch = () => {
      markActive();
    };

    const finishDrag = (e: PointerEvent) => {
      markActive();
      if (moveRafId !== 0) {
        cancelAnimationFrame(moveRafId);
        moveRafId = 0;
      }
      if (pendingPointerMove && draggedCrate && pendingPointerMove.isPrimary) {
        flushPointerMove();
      } else {
        pendingPointerMove = null;
      }
      if (!draggedCrate || !e.isPrimary) return;
      const finishedCrate = draggedCrate;
      draggedCrate = null;
      controls.enabled = true;
      renderer.domElement.style.cursor = 'default';
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      highlightDropPads(null, false);

      if (!hasMovedBeyondClick) {
        // Treated as click/tap -> open inspector tooltip!
        finishedCrate.group.position.copy(finishedCrate.homeWorldPos);
        propsRef.current.onSelectEntity({
          type: 'crate',
          crateId: finishedCrate.crateId,
          shelfId: finishedCrate.shelfId,
          attrName: finishedCrate.attrName,
        });
        updateLensArrows(finishedCrate.crateId);
        return;
      }

      if (candidateDropShelfId) {
        const moved = propsRef.current.onMoveCrate(
          finishedCrate.crateId,
          candidateDropShelfId,
          candidateIsUnpackBay,
        );
        if (!moved) {
          if (prefersReducedMotion) {
            finishedCrate.group.position.copy(finishedCrate.homeWorldPos);
          } else {
            bounceBackCrate = {
              handle: finishedCrate,
              until: performance.now() + 550,
            };
          }
        }
      } else {
        if (prefersReducedMotion) {
          finishedCrate.group.position.copy(finishedCrate.homeWorldPos);
        } else {
          bounceBackCrate = {
            handle: finishedCrate,
            until: performance.now() + 450,
          };
        }
      }
      candidateDropShelfId = null;
      candidateIsUnpackBay = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', finishDrag);
    renderer.domElement.addEventListener('pointercancel', finishDrag);
    renderer.domElement.addEventListener('wheel', onWheelOrTouch, { passive: true });
    renderer.domElement.addEventListener('touchstart', onWheelOrTouch, { passive: true });

    // WebGL Context Loss safety
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError('3D graphics context paused. Reload or restore window to resume.');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver handles window resize AND split-pane divider drag smoothly!
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 100);
        const h = Math.max(entry.contentRect.height, 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      markActive();
    });
    resizeObserver.observe(container);

    // 60fps animation loop with 2s idle 30fps cap, visibility pause, and Software-WebGL pacing guard
    function scheduleNextTick() {
      if (disposed || paused || frameId !== 0) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function afterDraw(cb: () => void) {
      if (disposed || paused || frameId !== 0) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          frameId = 0;
          if (disposed || paused) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick(frameTime?: number) {
      frameId = 0;
      if (disposed || paused) return;

      if (import.meta.env.DEV) {
        const ts = typeof frameTime === 'number' ? frameTime : performance.now();
        if (lastTickTime >= 0 && ts - lastTickTime < 4) {
          console.warn('[WarehouseCanvas] tick() ran more than once in the same animation frame.');
        }
        lastTickTime = ts;
      }

      const nowMs = performance.now();

      const isAnimating =
        camTransitionActive ||
        bounceBackCrate !== null ||
        pulseEndTime > 0 ||
        activeAnomalyMode !== null ||
        draggedCrate !== null;

      // Idle cap: after 2 seconds of inactivity with no active animation, cap to <=30 fps
      if (
        !isAnimating &&
        !needsImmediateRender &&
        nowMs - lastActivityTime >= 2000 &&
        nowMs - lastRenderTime < 33.3
      ) {
        scheduleNextTick();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth damped camera preset / focus transitions
      if (camTransitionActive) {
        const k = 6.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetPos.x, k, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetPos.y, k, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetPos.z, k, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camTargetLook.x, k, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camTargetLook.y, k, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camTargetLook.z, k, dt);
        if (camera.position.distanceTo(camTargetPos) < 0.04) {
          camTransitionActive = false;
        }
      }

      controls.update();

      // Bounce-back spring animation for rejected drops
      if (bounceBackCrate) {
        const h = bounceBackCrate.handle;
        h.group.position.x = THREE.MathUtils.damp(h.group.position.x, h.homeWorldPos.x, 12, dt);
        h.group.position.y = THREE.MathUtils.damp(h.group.position.y, h.homeWorldPos.y, 12, dt);
        h.group.position.z = THREE.MathUtils.damp(h.group.position.z, h.homeWorldPos.z, 12, dt);
        if (nowMs >= bounceBackCrate.until || h.group.position.distanceTo(h.homeWorldPos) < 0.015) {
          h.group.position.copy(h.homeWorldPos);
          bounceBackCrate = null;
        }
      }

      // Green/unpack pop pulse
      if (pulseEndTime > 0 && nowMs < pulseEndTime) {
        const p = (pulseEndTime - nowMs) / 650;
        const s = 1 + Math.sin(p * Math.PI) * 0.14;
        for (const ch of crateHandles) {
          if (ch !== draggedCrate) {
            ch.group.scale.setScalar(s);
          }
        }
      } else if (pulseEndTime > 0) {
        pulseEndTime = 0;
        for (const ch of crateHandles) {
          if (ch.group.scale.x !== 1) ch.group.scale.setScalar(1);
        }
      }

      // Animate Foreign Key rope beads smoothly along their curves (static midpoint when reduced motion is enabled)
      for (const rope of ropeHandles) {
        const t = prefersReducedMotion ? 0.5 : (elapsed * 0.28 + rope.phaseOffset) % 1;
        rope.curve.getPointAt(t, _vec3A);
        rope.beadMesh.position.copy(_vec3A);
      }

      // Anomaly 3D motion feedback
      if (activeAnomalyMode && nowMs < anomalyTimerEnd) {
        const phase = (anomalyTimerEnd - nowMs) / 2600;
        for (const rb of rowHandles) {
          if (!activeAnomalyShelves.includes(rb.shelfId)) continue;
          if (activeAnomalyMode === 'conflict' || activeAnomalyMode === 'blocked') {
            rb.group.position.x = rb.basePos.x + Math.sin(elapsed * 26) * 0.04;
          } else if (activeAnomalyMode === 'vanished' && rb.rowKey.includes('O3')) {
            const shrink = Math.max(0.05, phase);
            rb.group.scale.setScalar(shrink);
          } else if (activeAnomalyMode === 'clean_update' || activeAnomalyMode === 'clean_insert') {
            rb.group.position.y = rb.basePos.y + Math.abs(Math.sin(elapsed * 7)) * 0.08;
          }
        }
      } else if (activeAnomalyMode) {
        activeAnomalyMode = null;
        for (const rb of rowHandles) {
          rb.group.position.copy(rb.basePos);
          rb.group.scale.setScalar(1);
        }
      }

      renderer.render(scene, camera);
      lastRenderTime = nowMs;
      needsImmediateRender = false;

      scheduleNextTick();
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        paused = true;
        cancelPendingTick();
        if (moveRafId !== 0) {
          cancelAnimationFrame(moveRafId);
          moveRafId = 0;
        }
        pendingPointerMove = null;
      } else {
        paused = false;
        // Drain accumulated delta so camera lerps / bounce-back do not jump after returning
        clock.getDelta();
        lastRenderTime = 0;
        lastTickTime = -1;
        markActive();
        // Immediately render one fresh frame to reflect any theme switch or resize made while hidden
        if (!disposed) {
          controls.update();
          renderer.render(scene, camera);
          lastRenderTime = performance.now();
          needsImmediateRender = false;
          if (frameId === 0) {
            scheduleNextTick();
          }
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!paused && frameId === 0) {
      scheduleNextTick();
    }

    return () => {
      disposed = true;
      cancelPendingTick();
      if (moveRafId !== 0) {
        cancelAnimationFrame(moveRafId);
        moveRafId = 0;
      }
      pendingPointerMove = null;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', finishDrag);
      renderer.domElement.removeEventListener('pointercancel', finishDrag);
      renderer.domElement.removeEventListener('wheel', onWheelOrTouch);
      renderer.domElement.removeEventListener('touchstart', onWheelOrTouch);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposeObjectSubtree(scene);
      texLib.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync theme changes to warehouse floor & sky
  useEffect(() => {
    sceneCtrlRef.current?.updateEnvironmentTheme(theme === 'dark');
  }, [theme]);

  // Rebuild dynamic shelves, crates, rows, and FK ropes whenever central state changes
  useEffect(() => {
    sceneCtrlRef.current?.rebuildDynamicWorld();
  }, [stage, shelves, crates, snapshot, hoveredEntity, selectedEntity]);

  // Sync Dependency Lens toggle
  useEffect(() => {
    sceneCtrlRef.current?.updateLensArrows();
  }, [dependencyLens, hoveredEntity, selectedEntity]);

  // Smooth camera focus on stage change or Focus Shelf click
  useEffect(() => {
    if (focusShelfCmd.nonce > 0) {
      sceneCtrlRef.current?.triggerCameraFocus(focusShelfCmd.shelfId);
    }
  }, [focusShelfCmd]);

  // Trigger unpack/drop pulse animation
  useEffect(() => {
    if (unpackPulseNonce > 0) {
      sceneCtrlRef.current?.triggerPulseAnimation();
    }
  }, [unpackPulseNonce]);

  // Trigger Anomaly 3D feedback
  useEffect(() => {
    if (activeAnomaly) {
      sceneCtrlRef.current?.triggerAnomalyEffect(activeAnomaly);
    }
  }, [activeAnomaly]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 text-center dark:bg-slate-900">
        <div className="max-w-md rounded-xl border border-slate-300 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">3D Warehouse Unavailable</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full touch-none select-none [&_canvas]:touch-none"
      aria-label="3D Normalization Warehouse"
    />
  );
};
