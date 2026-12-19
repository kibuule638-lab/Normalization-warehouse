import * as THREE from 'three';
import { ComputedTable, CrateState, ForeignKeyEdge, ShelfState } from '../data/warehouseData';
import { ProceduralTextureLibrary } from './textures';

export interface ShelfMeshHandle {
  shelfId: string;
  group: THREE.Group;
  dropPadMesh: THREE.Mesh;
  dropPadMat: THREE.MeshStandardMaterial;
  unpackBayMesh?: THREE.Mesh;
  unpackBayMat?: THREE.MeshStandardMaterial;
  crateSlotPositions: THREE.Vector3[];
}

export interface CrateMeshHandle {
  crateId: string;
  attrName: string;
  shelfId: string;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  collarMat: THREE.MeshStandardMaterial;
  homeWorldPos: THREE.Vector3;
}

export interface RowBoxHandle {
  rowKey: string;
  shelfId: string;
  group: THREE.Group;
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
}

export interface AnimatedRopeHandle {
  tubeMesh: THREE.Mesh;
  beadMesh: THREE.Mesh;
  curve: THREE.CatmullRomCurve3;
  colorHex: number;
  phaseOffset: number;
}

/**
 * Builds the grounded Kampala school-supplies warehouse floor, aisle safety stripes,
 * subtle perimeter columns, and horizon-blended structure.
 */
export function buildWarehouseEnvironment(
  texLib: ProceduralTextureLibrary,
  darkMode: boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WarehouseEnvironment';

  // Main floor slab
  const floorGeo = new THREE.PlaneGeometry(46, 36);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: texLib.getFloorGridTexture(darkMode),
    roughness: 0.85,
    metalness: 0.05,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Subtle warehouse bay border frame (polygonOffset prevents z-fighting)
  const bayMat = new THREE.MeshStandardMaterial({
    color: darkMode ? 0x334155 : 0xcbd5e1,
    roughness: 0.7,
    metalness: 0.1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const bayLineH = new THREE.PlaneGeometry(14.5, 0.08);
  bayLineH.rotateX(-Math.PI / 2);
  const topLine = new THREE.Mesh(bayLineH, bayMat);
  topLine.position.set(0, 0.015, -4.2);
  const botLine = new THREE.Mesh(bayLineH, bayMat);
  botLine.position.set(0, 0.015, 4.4);
  group.add(topLine, botLine);

  // Perimeter warehouse steel pillars (back aisle context, never boxing in the camera)
  const pillarGeo = new THREE.BoxGeometry(0.28, 3.8, 0.28);
  const pillarBaseGeo = new THREE.BoxGeometry(0.46, 0.16, 0.46);
  const pillarMat = new THREE.MeshStandardMaterial({
    color: darkMode ? 0x334155 : 0x94a3b8,
    roughness: 0.45,
    metalness: 0.55,
  });
  const pillarPositions: [number, number][] = [
    [-7.5, -5.8],
    [0, -5.8],
    [7.5, -5.8],
  ];
  for (const [px, pz] of pillarPositions) {
    const pGroup = new THREE.Group();
    const post = new THREE.Mesh(pillarGeo, pillarMat);
    post.position.y = 1.9;
    post.castShadow = true;
    const base = new THREE.Mesh(pillarBaseGeo, pillarMat);
    base.position.y = 0.08;
    pGroup.add(post, base);
    pGroup.position.set(px, 0, pz);
    group.add(pGroup);
  }

  // Overhead roof truss beam connecting back pillars
  const beamGeo = new THREE.BoxGeometry(15.6, 0.22, 0.22);
  const beam = new THREE.Mesh(beamGeo, pillarMat);
  beam.position.set(0, 3.85, -5.8);
  group.add(beam);

  return group;
}

/**
 * Composite 7+ part procedural Shelf (Database Table) grounded at y = 0.
 * Includes steel uprights, deck, header signboard, brushed Gold Key Plate (1 or 2-part!),
 * interactive floor drop-pad, and optional 1NF Unpack Bay.
 */
export function buildShelfModel(
  shelf: ShelfState,
  tableData: ComputedTable | undefined,
  crateCount: number,
  texLib: ProceduralTextureLibrary,
  darkMode: boolean,
  isHighlighted: boolean,
): ShelfMeshHandle {
  const group = new THREE.Group();
  group.position.set(shelf.position[0], 0, shelf.position[2]);
  group.userData = { entityType: 'shelf', shelfId: shelf.id };

  const width = Math.max(2.6, Math.min(4.8, 1.3 + Math.max(crateCount, 2) * 0.62));
  const depth = 1.65;
  const deckY = 0.56;
  const postHeight = 2.05;

  // 1. Soft radial contact shadow on floor
  const shadowGeo = new THREE.PlaneGeometry(width + 0.9, depth + 1.0);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: texLib.getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: darkMode ? 0.55 : 0.35,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = 0.008;
  group.add(shadowPlane);

  // 2. Interactive floor drop pad (lights up during drag)
  const dropPadGeo = new THREE.PlaneGeometry(width + 0.45, depth + 0.55);
  dropPadGeo.rotateX(-Math.PI / 2);
  const dropPadMat = new THREE.MeshStandardMaterial({
    color: isHighlighted ? 0x38bdf8 : darkMode ? 0x1e293b : 0xdbeafe,
    roughness: 0.75,
    metalness: 0.05,
    transparent: true,
    opacity: isHighlighted ? 0.55 : 0.28,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const dropPadMesh = new THREE.Mesh(dropPadGeo, dropPadMat);
  dropPadMesh.position.y = 0.016;
  dropPadMesh.userData = { entityType: 'shelfDrop', shelfId: shelf.id };
  group.add(dropPadMesh);

  // 3. Steel uprights & base footplates
  const steelMat = new THREE.MeshStandardMaterial({
    color: isHighlighted ? 0x38bdf8 : darkMode ? 0x475569 : 0x64748b,
    roughness: 0.38,
    metalness: 0.72,
    flatShading: true,
  });
  const postGeo = new THREE.BoxGeometry(0.09, postHeight, 0.09);
  const footGeo = new THREE.BoxGeometry(0.18, 0.05, 0.18);
  const hx = width / 2 - 0.08;
  const hz = depth / 2 - 0.08;
  const corners: [number, number][] = [
    [-hx, -hz],
    [hx, -hz],
    [-hx, hz],
    [hx, hz],
  ];
  for (const [cx, cz] of corners) {
    const post = new THREE.Mesh(postGeo, steelMat);
    post.position.set(cx, postHeight / 2, cz);
    post.castShadow = true;
    const foot = new THREE.Mesh(footGeo, steelMat);
    foot.position.set(cx, 0.025, cz);
    group.add(post, foot);
  }

  // 4. Lower row-storage deck + main crate deck (warm timber/composite contrast against steel)
  const lowerDeckGeo = new THREE.BoxGeometry(width - 0.06, 0.08, depth - 0.06);
  const woodMat = new THREE.MeshStandardMaterial({
    color: darkMode ? 0x334155 : 0xe2e8f0,
    roughness: 0.82,
    metalness: 0.06,
    flatShading: true,
  });
  const lowerDeck = new THREE.Mesh(lowerDeckGeo, woodMat);
  lowerDeck.position.y = 0.18;
  lowerDeck.receiveShadow = true;
  lowerDeck.castShadow = true;

  const upperDeck = new THREE.Mesh(lowerDeckGeo, woodMat);
  upperDeck.position.y = deckY;
  upperDeck.receiveShadow = true;
  upperDeck.castShadow = true;
  group.add(lowerDeck, upperDeck);

  // 5. Header signboard beam + glowing CanvasTexture sign
  const signBackGeo = new THREE.BoxGeometry(width - 0.1, 0.46, 0.1);
  const signBackMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.4,
    metalness: 0.5,
  });
  const signBack = new THREE.Mesh(signBackGeo, signBackMat);
  signBack.position.set(0, postHeight - 0.12, -hz + 0.04);
  group.add(signBack);

  const hasProblem = Boolean(tableData?.columns.some((c) => c.isProblem));
  const signStatus: 'normal' | 'warning' | 'fixed' = hasProblem
    ? 'warning'
    : tableData && tableData.rows.length > 0 && !tableData.rows.some((r) => r.duplicateCols.length > 0)
      ? 'fixed'
      : 'normal';

  const signFaceGeo = new THREE.PlaneGeometry(width - 0.22, 0.4);
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: texLib.getShelfSignTexture(shelf.name, tableData?.rows.length ?? 0, signStatus, darkMode),
    emissive: new THREE.Color(signStatus === 'warning' ? 0x451a03 : signStatus === 'fixed' ? 0x064e3b : 0x0c4a6e),
    emissiveIntensity: isHighlighted ? 0.65 : 0.32,
    roughness: 0.35,
    metalness: 0.1,
  });
  const signFace = new THREE.Mesh(signFaceGeo, signFaceMat);
  signFace.position.set(0, postHeight - 0.12, -hz + 0.095);
  group.add(signFace);

  // 6. Gold Key Plate bolted to front of shelf (TWO-part interlocking plate if composite PK!)
  const pkNames = shelf.pkCrateIds;
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.88,
    roughness: 0.22,
    emissive: new THREE.Color(0x92400e),
    emissiveIntensity: 0.15,
  });

  if (pkNames.length >= 2) {
    // Two-part interlocking Gold Key Plate for composite keys like (OrderID, ProductID)
    const partGeo = new THREE.BoxGeometry(0.9, 0.24, 0.07);
    const leftPlate = new THREE.Mesh(partGeo, goldMat);
    leftPlate.position.set(-0.47, deckY, hz + 0.04);
    const rightPlate = new THREE.Mesh(partGeo, goldMat);
    rightPlate.position.set(0.47, deckY, hz + 0.04);

    // Interlocking center bridge pin
    const bridgeGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12);
    bridgeGeo.rotateZ(Math.PI / 2);
    const bridge = new THREE.Mesh(bridgeGeo, goldMat);
    bridge.position.set(0, deckY, hz + 0.05);
    group.add(leftPlate, rightPlate, bridge);

    const plaqueGeo = new THREE.PlaneGeometry(1.76, 0.22);
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: texLib.getGoldKeyPlateTexture(pkNames),
      roughness: 0.3,
      metalness: 0.45,
    });
    const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaque.position.set(0, deckY, hz + 0.08);
    group.add(plaque);
  } else {
    const plateGeo = new THREE.BoxGeometry(1.55, 0.24, 0.07);
    const plate = new THREE.Mesh(plateGeo, goldMat);
    plate.position.set(0, deckY, hz + 0.04);
    group.add(plate);

    const plaqueGeo = new THREE.PlaneGeometry(1.48, 0.22);
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: texLib.getGoldKeyPlateTexture(pkNames),
      roughness: 0.3,
      metalness: 0.45,
    });
    const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaque.position.set(0, deckY, hz + 0.08);
    group.add(plaque);
  }

  // 7. Optional 1NF Unpack Bay beside OrderLines when Items is still crammed
  let unpackBayMesh: THREE.Mesh | undefined;
  let unpackBayMat: THREE.MeshStandardMaterial | undefined;
  if (shelf.acceptsUnpackItems) {
    const bayGeo = new THREE.BoxGeometry(1.4, 0.08, 1.25);
    unpackBayMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: new THREE.Color(0x059669),
      emissiveIntensity: 0.38,
      roughness: 0.5,
      metalness: 0.15,
      transparent: true,
      opacity: 0.85,
    });
    unpackBayMesh = new THREE.Mesh(bayGeo, unpackBayMat);
    unpackBayMesh.position.set(width / 2 + 0.88, 0.04, 0);
    unpackBayMesh.userData = { entityType: 'unpackBay', shelfId: shelf.id };
    group.add(unpackBayMesh);
  }

  // Compute neat crate slot positions across the upper deck
  const slotCount = Math.max(crateCount, 1);
  const usableW = width - 0.55;
  const crateSlotPositions: THREE.Vector3[] = [];
  for (let i = 0; i < slotCount; i++) {
    const t = slotCount === 1 ? 0.5 : i / (slotCount - 1);
    const localX = slotCount === 1 ? 0 : (t - 0.5) * usableW;
    crateSlotPositions.push(new THREE.Vector3(shelf.position[0] + localX, deckY + 0.04, shelf.position[2]));
  }

  return {
    shelfId: shelf.id,
    group,
    dropPadMesh,
    dropPadMat,
    unpackBayMesh,
    unpackBayMat,
    crateSlotPositions,
  };
}

/**
 * Composite 5-8 part Attribute Crate (Database Column) grounded at bottom-center (y = 0).
 * Crammed crates in 0NF/1NF show visibly bulging bags/bundles poking out of the crate!
 */
export function buildCrateModel(
  crate: CrateState,
  role: 'pk' | 'fk' | 'normal' | 'problem' | 'fixed',
  slotPos: THREE.Vector3,
  texLib: ProceduralTextureLibrary,
  isHighlighted: boolean,
): CrateMeshHandle {
  const group = new THREE.Group();
  group.position.copy(slotPos);
  group.userData = { entityType: 'crate', crateId: crate.id, shelfId: crate.shelfId, attrName: crate.name };

  const baseScale = crate.crammed ? 1.16 : 1.0;
  const sizeW = 0.5 * baseScale;
  const sizeH = 0.44 * baseScale;
  const sizeD = 0.5 * baseScale;

  const bodyColorMap = {
    pk: 0xd97706,
    fk: 0x2563eb,
    normal: 0x0f766e,
    problem: 0xea580c,
    fixed: 0x059669,
  };

  // 1. Main crate body
  const bodyGeo = new THREE.BoxGeometry(sizeW, sizeH, sizeD);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: crate.crammed ? 0x9a3412 : 0xb45309,
    roughness: 0.78,
    metalness: 0.06,
    flatShading: true,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = sizeH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 2. Semantic color-coded collar trim around crate base (never hue-only; paired with top text plaque)
  const collarGeo = new THREE.BoxGeometry(sizeW + 0.05, 0.08, sizeD + 0.05);
  const collarMat = new THREE.MeshStandardMaterial({
    color: bodyColorMap[role],
    roughness: 0.32,
    metalness: role === 'pk' ? 0.8 : 0.25,
    emissive: new THREE.Color(bodyColorMap[role]),
    emissiveIntensity: isHighlighted ? 0.75 : 0.18,
  });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = 0.05;
  group.add(collar);

  // 3. Corner metal/wood rails for crisp low-poly silhouette
  const railGeo = new THREE.BoxGeometry(sizeW + 0.03, 0.05, sizeD + 0.03);
  const topRail = new THREE.Mesh(railGeo, collarMat);
  topRail.position.y = sizeH - 0.025;
  group.add(topRail);

  // 4. Top readable label plate (CanvasTexture)
  const labelGeo = new THREE.PlaneGeometry(sizeW - 0.04, sizeD - 0.1);
  labelGeo.rotateX(-Math.PI / 2);
  const labelMat = new THREE.MeshStandardMaterial({
    map: texLib.getCrateLabelTexture(crate.name, role),
    roughness: 0.45,
    metalness: 0.05,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: isHighlighted ? 0.18 : 0.04,
  });
  const topLabel = new THREE.Mesh(labelGeo, labelMat);
  topLabel.position.y = sizeH + 0.008;
  group.add(topLabel);

  // Front angled mini-label so attribute name is legible from low camera angles too
  const frontLabelGeo = new THREE.PlaneGeometry(sizeW - 0.04, 0.22);
  const frontLabel = new THREE.Mesh(frontLabelGeo, labelMat);
  frontLabel.position.set(0, sizeH * 0.56, sizeD / 2 + 0.006);
  group.add(frontLabel);

  // 5. Crammed bag-in-a-slot sub-parcels for Stage 0 / early Stage 1 repeating groups
  if (crate.crammed) {
    const miniColors = [0xf59e0b, 0xf97316, 0xef4444, 0xfbbf24];
    const miniGeo = new THREE.BoxGeometry(0.16, 0.14, 0.16);
    for (let i = 0; i < 4; i++) {
      const miniMat = new THREE.MeshStandardMaterial({
        color: miniColors[i],
        roughness: 0.65,
        metalness: 0.05,
        flatShading: true,
      });
      const mini = new THREE.Mesh(miniGeo, miniMat);
      mini.position.set((i % 2 === 0 ? -1 : 1) * 0.13, sizeH + 0.08 + (i > 1 ? 0.06 : 0), (i < 2 ? -1 : 1) * 0.11);
      mini.rotation.set(0.25 * (i - 1.5), 0.4 * i, 0.2 * (i - 1));
      mini.castShadow = true;
      group.add(mini);
    }
  }

  // 6. Invisible slightly-larger hit mesh for easy touch & mouse dragging
  const hitGeo = new THREE.BoxGeometry(0.66, 0.72, 0.66);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 0.34;
  hitMesh.userData = { entityType: 'crate', crateId: crate.id, shelfId: crate.shelfId, attrName: crate.name };
  group.add(hitMesh);

  return {
    crateId: crate.id,
    attrName: crate.name,
    shelfId: crate.shelfId,
    group,
    hitMesh,
    collarMat,
    homeWorldPos: slotPos.clone(),
  };
}

/**
 * Builds crisp row data boxes placed on the lower shelf deck so learners visually see
 * rows multiply (1NF), duplicates tinted red, and clean linked rows after normalization.
 */
export function buildRowBoxesForShelf(
  shelf: ShelfState,
  tableData: ComputedTable | undefined,
  texLib: ProceduralTextureLibrary,
  hoveredRowKey: string | undefined,
): RowBoxHandle[] {
  if (!tableData || tableData.rows.length === 0) return [];

  const handles: RowBoxHandle[] = [];
  const rows = tableData.rows.slice(0, 8);
  const colsPerRow = Math.min(4, Math.max(2, Math.ceil(rows.length / 2)));
  const boxGeo = new THREE.BoxGeometry(0.56, 0.14, 0.34);

  rows.forEach((row, idx) => {
    const colIdx = idx % colsPerRow;
    const depthIdx = Math.floor(idx / colsPerRow);
    const x = shelf.position[0] + (colIdx - (colsPerRow - 1) / 2) * 0.64;
    const z = shelf.position[2] + (depthIdx === 0 ? -0.24 : 0.24);
    const y = 0.29;

    const hasDup = row.duplicateCols.length > 0;
    const hasProb = row.problemCols.length > 0;
    const variant: 'clean' | 'duplicate' | 'problem' | 'linked' = hasProb
      ? 'problem'
      : hasDup
        ? 'duplicate'
        : row.flashGreen
          ? 'linked'
          : 'clean';

    // Short readable summary for the tiny box label
    const firstVal = Object.values(row.cells)[0] ?? '';
    const secondVal = Object.values(row.cells)[1] ?? '';
    const labelText = secondVal && secondVal !== '—' ? `${firstVal}·${secondVal}` : firstVal;

    const mat = new THREE.MeshStandardMaterial({
      map: texLib.getRowBoxTexture(labelText, variant),
      roughness: 0.55,
      metalness: 0.05,
      emissive: new THREE.Color(
        hoveredRowKey === row.rowKey
          ? 0x38bdf8
          : variant === 'duplicate'
            ? 0x7f1d1d
            : variant === 'problem'
              ? 0x7c2d12
              : 0x000000,
      ),
      emissiveIntensity: hoveredRowKey === row.rowKey ? 0.65 : 0.15,
    });

    const group = new THREE.Group();
    const mesh = new THREE.Mesh(boxGeo, mat);
    mesh.castShadow = true;
    mesh.userData = {
      entityType: 'row',
      shelfId: shelf.id,
      rowKey: row.rowKey,
    };
    group.add(mesh);

    // If crammed/problem in Stage 0, stack mini bulging boxes on top of the row box
    if (hasProb && row.problemCols.includes('Items')) {
      const bagGeo = new THREE.BoxGeometry(0.18, 0.1, 0.18);
      const bagMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });
      const b1 = new THREE.Mesh(bagGeo, bagMat);
      b1.position.set(-0.12, 0.11, 0);
      b1.rotation.y = 0.3;
      const b2 = new THREE.Mesh(bagGeo, bagMat);
      b2.position.set(0.12, 0.11, 0.04);
      b2.rotation.y = -0.35;
      group.add(b1, b2);
    }

    group.position.set(x, y, z);
    handles.push({
      rowKey: row.rowKey,
      shelfId: shelf.id,
      group,
      mesh,
      basePos: new THREE.Vector3(x, y, z),
    });
  });

  return handles;
}

/**
 * Animated curved Foreign Key rope from a crate to the target shelf's Gold Key Plate.
 */
export function buildForeignKeyRope(
  fk: ForeignKeyEdge,
  fromPos: THREE.Vector3,
  targetShelf: ShelfState,
  index: number,
): AnimatedRopeHandle {
  const toPos = new THREE.Vector3(
    targetShelf.position[0],
    0.58,
    targetShelf.position[2] + 0.78,
  );
  const mid = fromPos.clone().lerp(toPos, 0.5);
  mid.y += 1.05 + (index % 2) * 0.28;

  const curve = new THREE.CatmullRomCurve3([
    fromPos.clone().add(new THREE.Vector3(0, 0.25, 0)),
    mid,
    toPos,
  ]);

  const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.024, 8, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: new THREE.Color(0x1d4ed8),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.2,
  });
  const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);

  const beadGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const beadMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: new THREE.Color(0x60a5fa),
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const beadMesh = new THREE.Mesh(beadGeo, beadMat);

  return {
    tubeMesh,
    beadMesh,
    curve,
    colorHex: 0x3b82f6,
    phaseOffset: index * 0.33,
  };
}

/**
 * Builds a Dependency Lens arrow (green = full key, amber = partial key, red = transitive chain).
 */
export function buildDependencyArrowGroup(
  fromPos: THREE.Vector3,
  toPos: THREE.Vector3,
  colorHex: number,
  arcHeight = 0.75,
): THREE.Group {
  const group = new THREE.Group();
  const start = fromPos.clone().add(new THREE.Vector3(0, 0.5, 0));
  const end = toPos.clone().add(new THREE.Vector3(0, 0.5, 0));
  const mid = start.clone().lerp(end, 0.5);
  mid.y += arcHeight;

  const curve = new THREE.CatmullRomCurve3([start, mid, end]);
  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: new THREE.Color(colorHex),
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  const tube = new THREE.Mesh(tubeGeo, mat);
  group.add(tube);

  // Cone arrowhead oriented along tangent at end
  const tangent = curve.getTangent(0.98).normalize();
  const coneGeo = new THREE.ConeGeometry(0.09, 0.22, 10);
  const cone = new THREE.Mesh(coneGeo, mat);
  cone.position.copy(end);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
  group.add(cone);

  return group;
}

/**
 * Recursively disposes geometries and materials inside a Three.js Object3D subtree
 * without touching cached CanvasTextures managed by ProceduralTextureLibrary.
 */
export function disposeObjectSubtree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        m.dispose();
      }
    }
  });
}
