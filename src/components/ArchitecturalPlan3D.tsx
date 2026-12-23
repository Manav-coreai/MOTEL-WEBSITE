import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { SPACES, SpaceItem } from '../data/hospitalityData';

interface ArchitecturalPlan3DProps {
  activeSpaceId: string;
  onSelectSpace: (spaceId: string) => void;
  onEstimateSpace: (spaceId: string) => void;
}

type CameraPreset = 'isometric' | 'top' | 'terrace';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  isometric: {
    label: 'Isometric 3D',
    pos: [10.5, 8.2, 10.5],
    target: [0, 0.8, 0],
  },
  top: {
    label: 'Top Plan',
    pos: [0.01, 14.5, 0.2],
    target: [0, 0, 0],
  },
  terrace: {
    label: 'Terrace View',
    pos: [-9.2, 4.6, 8.4],
    target: [0, 1.0, 0],
  },
};

function createTravertineGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#25221e';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle limestone stone grain speckles
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 139) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(200,164,107,0.045)' : 'rgba(255,255,255,0.025)';
      ctx.fillRect(x, y, 2, 2);
    }

    // Architectural tile & scale grid lines
    ctx.strokeStyle = 'rgba(200, 164, 107, 0.16)';
    ctx.lineWidth = 1.5;
    const step = 64;
    for (let pos = 0; pos <= 512; pos += step) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(512, pos);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function buildSpaceModel(
  space: SpaceItem,
  showWalls: boolean,
  floorTexture: THREE.CanvasTexture,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();

  // Shared calibrated PBR materials
  const slabMat = new THREE.MeshStandardMaterial({
    map: floorTexture,
    roughness: 0.72,
    metalness: 0.08,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x2c2823,
    roughness: 0.85,
    metalness: 0.05,
  });
  const oakMat = new THREE.MeshStandardMaterial({
    color: 0x8b6239,
    roughness: 0.58,
    metalness: 0.06,
  });
  const linenMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd3,
    roughness: 0.9,
    metalness: 0.02,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc8a46b,
    roughness: 0.24,
    metalness: 0.88,
  });
  const travertineMat = new THREE.MeshStandardMaterial({
    color: 0xb9aa94,
    roughness: 0.68,
    metalness: 0.05,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x225a54,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 0.9,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbcd0d6,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.4,
    depthWrite: false,
  });

  // Dimensions scaled smoothly by space footprint
  const isEvent = space.category === 'events';
  const isPool = space.id === 'saltwater-pool-deck';
  const width = isEvent ? 10.6 : space.id === 'corner-loft-king' ? 9.2 : 8.2;
  const depth = isEvent ? 7.6 : space.id === 'cedar-terrace-suite' ? 6.8 : 6.0;

  // 1. Primary architectural podium slab (bottom-center grounded)
  const podium = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.35, depth + 0.8), travertineMat);
  podium.position.set(0, 0.175, 0);
  podium.receiveShadow = true;
  group.add(podium);

  const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, depth), slabMat);
  floorSlab.position.set(0, 0.39, 0);
  floorSlab.receiveShadow = true;
  group.add(floorSlab);

  const wallHeight = 2.6;
  const wallY = 0.43 + wallHeight / 2;

  if (showWalls && !isPool) {
    // Back structural limestone wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, 0.22), wallMat);
    backWall.position.set(0, wallY, -depth / 2 + 0.11);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    group.add(backWall);

    // Side structural wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallHeight, depth), wallMat);
    leftWall.position.set(-width / 2 + 0.11, wallY, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    group.add(leftWall);

    // Architectural brass coping strip along cutaway wall tops
    const backCap = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, 0.24), brassMat);
    backCap.position.set(0, 0.43 + wallHeight + 0.025, -depth / 2 + 0.11);
    group.add(backCap);

    const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, depth), brassMat);
    leftCap.position.set(-width / 2 + 0.11, 0.43 + wallHeight + 0.025, 0);
    group.add(leftCap);

    // Right cutaway half-wall + glass terrace bay
    const rightHalf = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallHeight, depth * 0.45), wallMat);
    rightHalf.position.set(width / 2 - 0.09, wallY, -depth * 0.275);
    rightHalf.castShadow = true;
    group.add(rightHalf);

    const glassWall = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, wallHeight * 0.88, 0.06), glassMat);
    glassWall.position.set(-width * 0.1, 0.43 + (wallHeight * 0.88) / 2, depth / 2 - 0.8);
    glassWall.renderOrder = 3;
    group.add(glassWall);

    // Steel mullions for glazing
    for (let m = -2; m <= 2; m += 1) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallHeight * 0.9, 0.09), brassMat);
      mullion.position.set(-width * 0.1 + m * (width * 0.17), 0.43 + (wallHeight * 0.9) / 2, depth / 2 - 0.8);
      group.add(mullion);
    }
  }

  // Helper: Build luxury bed assembly
  const addBed = (bx: number, bz: number, bedW: number) => {
    const bedGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.36, 2.2), oakMat);
    frame.position.set(0, 0.18, 0);
    frame.castShadow = true;
    bedGroup.add(frame);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.14, 0.26, 2.04), linenMat);
    mattress.position.set(0, 0.49, 0.02);
    mattress.castShadow = true;
    bedGroup.add(mattress);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.5, 1.15, 0.14), oakMat);
    headboard.position.set(0, 0.58, -1.08);
    headboard.castShadow = true;
    bedGroup.add(headboard);

    const pillowCount = bedW > 1.7 ? 2 : 1;
    for (let p = 0; p < pillowCount; p += 1) {
      const offset = pillowCount === 2 ? (p === 0 ? -0.45 : 0.45) : 0;
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.42), linenMat);
      pillow.position.set(offset, 0.68, -0.74);
      bedGroup.add(pillow);
    }

    // Brass bedside sconces
    const sconceL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 12), brassMat);
    sconceL.position.set(-bedW / 2 - 0.26, 1.05, -0.96);
    bedGroup.add(sconceL);

    const sconceR = sconceL.clone();
    sconceR.position.x = bedW / 2 + 0.26;
    bedGroup.add(sconceR);

    bedGroup.position.set(bx, 0.43, bz);
    group.add(bedGroup);
  };

  if (isPool) {
    // Courtyard Pool 3D Architectural Plan
    const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 3.6), waterMat);
    poolBasin.position.set(-0.8, 0.46, 0.2);
    group.add(poolBasin);

    // Cedar pergola beams
    for (let i = 0; i < 6; i += 1) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 6.2), oakMat);
      beam.position.set(2.8 + i * 0.42, 2.75, 0);
      beam.castShadow = true;
      group.add(beam);
    }
    const postF = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), oakMat);
    postF.position.set(2.9, 1.6, 2.8);
    group.add(postF);
    const postB = postF.clone();
    postB.position.z = -2.8;
    group.add(postB);

    // Sun loungers
    for (let l = 0; l < 4; l += 1) {
      const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.72), linenMat);
      lounger.position.set(3.5, 0.55, -2.0 + l * 1.3);
      lounger.castShadow = true;
      group.add(lounger);
    }

    // Circular limestone firepit
    const firepit = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.42, 24), travertineMat);
    firepit.position.set(-3.4, 0.64, -2.1);
    firepit.castShadow = true;
    group.add(firepit);
  } else if (space.id === 'timber-glass-pavilion') {
    // Grand Pavilion Banquet Table & Trusses
    const longTable = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.1, 1.75), oakMat);
    longTable.position.set(0, 1.15, 0);
    longTable.castShadow = true;
    group.add(longTable);

    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 1.4), brassMat);
    legA.position.set(-2.3, 0.79, 0);
    group.add(legA);
    const legB = legA.clone();
    legB.position.x = 2.3;
    group.add(legB);

    // 10 chairs around banquet table
    for (let c = -2; c <= 2; c += 1) {
      const chairTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.48), linenMat);
      chairTop.position.set(c * 1.15, 0.66, 1.25);
      chairTop.castShadow = true;
      group.add(chairTop);

      const chairOpp = chairTop.clone();
      chairOpp.position.z = -1.25;
      group.add(chairOpp);
    }

    // Overhead timber trusses
    if (showWalls) {
      for (let t = -3.6; t <= 3.6; t += 2.4) {
        const truss = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, depth), oakMat);
        truss.position.set(t, 3.05, 0);
        group.add(truss);
      }
    }
  } else if (space.id === 'courtyard-double-queen') {
    // Two Queen Beds + Patio Table
    addBed(-1.7, -1.2, 1.65);
    addBed(1.3, -1.2, 1.65);

    const consoleUnit = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.58, 0.52), oakMat);
    consoleUnit.position.set(-0.2, 0.72, 1.55);
    consoleUnit.castShadow = true;
    group.add(consoleUnit);

    const bathPartition = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.2, 0.14), travertineMat);
    bathPartition.position.set(2.9, 1.53, 0.6);
    if (showWalls) group.add(bathPartition);
  } else {
    // Luxury King Suite / Corner Loft / Roadside Studio
    addBed(-1.4, -1.1, 2.1);

    // Lounge sofa or daybed
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.46, 0.96), linenMat);
    sofa.position.set(2.1, 0.66, -1.0);
    sofa.castShadow = true;
    group.add(sofa);

    // Travertine coffee table
    const coffeeTable = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.36, 24), travertineMat);
    coffeeTable.position.set(2.1, 0.61, 0.35);
    coffeeTable.castShadow = true;
    group.add(coffeeTable);

    // Soaking tub or work desk in suite bath zone
    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.58, 0.92), travertineMat);
    tub.position.set(-2.5, 0.72, 1.1);
    tub.castShadow = true;
    group.add(tub);

    // Terrace seating outside glazing
    const terraceChair = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.75), oakMat);
    terraceChair.position.set(1.6, 0.65, depth / 2 - 0.3);
    group.add(terraceChair);

    const terraceTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 16), brassMat);
    terraceTable.position.set(2.55, 0.64, depth / 2 - 0.3);
    group.add(terraceTable);
  }

  return group;
}

export function ArchitecturalPlan3D({
  activeSpaceId,
  onSelectSpace,
  onEstimateSpace,
}: ArchitecturalPlan3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>('isometric');
  const [showWalls, setShowWalls] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const activeSpace = SPACES.find((s) => s.id === activeSpaceId) ?? SPACES[0];

  const sceneApiRef = useRef<{
    rebuild: (space: SpaceItem, walls: boolean) => void;
    setCameraPreset: (p: CameraPreset) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0d0b);
    scene.fog = new THREE.Fog(0x0d0d0b, 18, 40);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.isometric.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6.5;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.target.set(...CAMERA_PRESETS.isometric.target);

    // Three-point warm/cool luxury architectural lighting rig
    const hemi = new THREE.HemisphereLight(0xf6efe4, 0x1d1b18, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffeed6, 1.85);
    keyLight.position.set(10, 14, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc8a46b, 0.75);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    // Subtle ground contact plane
    const groundGeo = new THREE.PlaneGeometry(60, 60);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0b,
      roughness: 0.95,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    scene.add(ground);

    const floorTexture = createTravertineGridTexture(
      renderer.capabilities.getMaxAnisotropy()
    );

    let currentModel: THREE.Group | null = null;
    const targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.isometric.pos);
    const targetLookAt = new THREE.Vector3(...CAMERA_PRESETS.isometric.target);
    let animatingCamera = false;

    const disposeGroup = (grp: THREE.Group) => {
      grp.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
    };

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        let needsMore = false;
        if (animatingCamera) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 7, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 7, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, 7, delta);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLookAt.x, 7, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLookAt.y, 7, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLookAt.z, 7, delta);

          if (camera.position.distanceTo(targetCamPos) < 0.05) {
            camera.position.copy(targetCamPos);
            controls.target.copy(targetLookAt);
            animatingCamera = false;
          } else {
            needsMore = true;
          }
        }

        const controlsMoving = controls.update();
        if (controlsMoving && !isSoftwareGl) {
          needsMore = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    const rebuild = (space: SpaceItem, walls: boolean) => {
      if (currentModel) {
        scene.remove(currentModel);
        disposeGroup(currentModel);
      }
      currentModel = buildSpaceModel(space, walls, floorTexture, isSoftwareGl);
      scene.add(currentModel);
      requestRender();
    };

    const setCameraPreset = (p: CameraPreset) => {
      const cfg = CAMERA_PRESETS[p];
      targetCamPos.set(...cfg.pos);
      targetLookAt.set(...cfg.target);
      animatingCamera = true;
      requestRender();
    };

    sceneApiRef.current = { rebuild, setCameraPreset };

    rebuild(activeSpace, showWalls);

    const onControlStart = () => {
      animatingCamera = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      if (currentModel) disposeGroup(currentModel);
      groundGeo.dispose();
      groundMat.dispose();
      floorTexture.dispose();
      envTarget.dispose();
      renderer.dispose();
      sceneApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.rebuild(activeSpace, showWalls);
  }, [activeSpace, showWalls]);

  const handlePresetClick = (p: CameraPreset) => {
    setPreset(p);
    sceneApiRef.current?.setCameraPreset(p);
  };

  return (
    <div
      id="spatial-plan-3d"
      className="mt-12 rounded-xl border border-[#2A2722] bg-[#141412] overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-6 py-5 border-b border-[#2A2722] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#C8A46B]">
            Interactive 3D Architectural Plan · Drag to Orbit · Scroll to Zoom
          </p>
          <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
            {activeSpace.name} — {activeSpace.sqft} sq ft Spatial Model
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-[#B5AFA4] tabular-nums">
            {activeSpace.wing} · {activeSpace.bedOrLayout}
          </span>
          <button
            type="button"
            onClick={() => onEstimateSpace(activeSpace.id)}
            className="px-4 py-2 text-xs font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] transition-colors rounded-md cursor-pointer whitespace-nowrap"
          >
            Estimate {activeSpace.code}
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Viewport + Compact Bottom Control Bar */}
      <div className="relative h-[440px] sm:h-[520px] bg-[#0D0D0B]">
        {webglError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-2">
            <p className="font-display text-xl text-[#F4F1EA]">
              3D Spatial Plan Unavailable
            </p>
            <p className="text-sm text-[#B5AFA4] max-w-md">
              WebGL hardware context is paused on this device. Select any suite or pavilion above to review full architectural specifications.
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            aria-label={`Interactive 3D architectural model for ${activeSpace.name}`}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          />
        )}

        {/* Solid/RGBA Bottom Dock (Zero backdrop-blur over WebGL, zero center occlusion) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-[920px] bg-[#141412]/94 border border-[#2A2722] rounded-lg px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Space Switcher */}
          <div className="flex flex-wrap items-center gap-1">
            {SPACES.map((space) => {
              const selected = space.id === activeSpace.id;
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => onSelectSpace(space.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-[#C8A46B] text-[#0B0B0A]'
                      : 'text-[#B5AFA4] hover:text-[#F4F1EA] hover:bg-[#1C1B18]'
                  }`}
                >
                  {space.code}
                </button>
              );
            })}
          </div>

          {/* Camera & Cutaway Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handlePresetClick(key)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                  preset === key
                    ? 'border-[#C8A46B] text-[#F4F1EA] bg-[#1C1B18]'
                    : 'border-[#2A2722] text-[#B5AFA4] hover:text-[#F4F1EA]'
                }`}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowWalls((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-[#2A2722] text-[#F4F1EA] hover:border-[#C8A46B] transition-colors whitespace-nowrap cursor-pointer"
            >
              {showWalls ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showWalls ? 'Open Plan' : 'Show Walls'}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresetClick('isometric')}
              aria-label="Reset 3D camera"
              className="p-1.5 rounded border border-[#2A2722] text-[#B5AFA4] hover:text-[#F4F1EA] hover:border-[#C8A46B] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
