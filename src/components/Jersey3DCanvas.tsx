import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { asset } from '../data/s8ulData';

interface Jersey3DCanvasProps {
  popProgress: number;
  side: 'Front' | 'Back';
  snapNonce: number;
  autoOrbit: boolean;
  zoomed: boolean;
  reducedMotion: boolean;
  onUserInteract?: () => void;
}

/**
 * Creates a contoured 3D garment shell geometry so the jersey has real
 * chest/torso curvature rather than a flat card.
 */
function createContouredShellGeometry(width: number, height: number, depth: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 40, 54);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5);
    const ny = y / (height * 0.5);

    const torsoCurve = Math.max(0, Math.cos(nx * Math.PI * 0.5));
    const chestProfile = 0.72 + 0.28 * Math.sin((ny + 0.55) * Math.PI * 0.55);
    const z = torsoCurve * chestProfile * depth;

    pos.setZ(i, z);
  }

  geo.computeVertexNormals();
  return geo;
}

export function Jersey3DCanvas({
  popProgress,
  side,
  snapNonce,
  autoOrbit,
  zoomed,
  reducedMotion,
  onUserInteract,
}: Jersey3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const popRef = useRef(popProgress);
  const autoOrbitRef = useRef(autoOrbit);
  const zoomedRef = useRef(zoomed);
  const onUserInteractRef = useRef(onUserInteract);
  const targetFlipRef = useRef(0);
  const currentFlipRef = useRef(0);

  popRef.current = popProgress;
  autoOrbitRef.current = autoOrbit;
  zoomedRef.current = zoomed;
  onUserInteractRef.current = onUserInteract;

  // Smoothly flip the 3D jersey group when Front/Back button is clicked
  useEffect(() => {
    if (snapNonce === 0) return;
    targetFlipRef.current = side === 'Front' ? 0 : Math.PI;
  }, [side, snapNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.02, 5.15);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.34;
    controls.maxPolarAngle = Math.PI * 0.64;
    controls.rotateSpeed = 0.78;
    controls.target.set(0, 0, 0);

    // Pause auto-orbit immediately when user manually drags so it never fights the cursor
    const handleControlStart = () => {
      onUserInteractRef.current?.();
    };
    controls.addEventListener('start', handleControlStart);

    // Studio Lighting Rig: Warm Key + Cobalt Rim + Championship Gold Rim
    const ambient = new THREE.AmbientLight('#f4f1e8', 1.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fffdf8', 1.7);
    keyLight.position.set(2.8, 3.4, 4.2);
    scene.add(keyLight);

    const cobaltRim = new THREE.PointLight('#1E73D8', 9.0, 14);
    cobaltRim.position.set(-2.9, 1.5, -2.2);
    scene.add(cobaltRim);

    const goldRim = new THREE.PointLight('#E5B842', 4.5, 12);
    goldRim.position.set(2.9, -0.5, -2.1);
    scene.add(goldRim);

    const jerseyGroup = new THREE.Group();
    scene.add(jerseyGroup);

    const loader = new THREE.TextureLoader();
    const frontTex = loader.load(asset('S8UL_JERSEY_FRONT_1.webp'));
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = 8;

    const backTex = loader.load(asset('S8UL_JERSEY_BACK.webp'));
    backTex.colorSpace = THREE.SRGBColorSpace;
    backTex.anisotropy = 8;

    const shellWidth = 1.92;
    const shellHeight = 2.74;
    const shellDepth = 0.24;

    const frontGeo = createContouredShellGeometry(shellWidth, shellHeight, shellDepth);
    const backGeo = createContouredShellGeometry(shellWidth, shellHeight, shellDepth);

    const frontMat = new THREE.MeshPhysicalMaterial({
      map: frontTex,
      transparent: true,
      alphaTest: 0.14,
      roughness: 0.56,
      metalness: 0.04,
      sheen: 0.75,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color('#dce8ff'),
      side: THREE.FrontSide,
    });

    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTex,
      transparent: true,
      alphaTest: 0.14,
      roughness: 0.56,
      metalness: 0.04,
      sheen: 0.75,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color('#dce8ff'),
      side: THREE.FrontSide,
    });

    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.z = 0;
    jerseyGroup.add(frontMesh);

    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = 0;
    jerseyGroup.add(backMesh);

    // Studio Turntable Ring beneath jersey
    const ringGeo = new THREE.RingGeometry(0.95, 1.0, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#1E73D8',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -1.48;
    jerseyGroup.add(ringMesh);

    const innerRingGeo = new THREE.RingGeometry(0.62, 0.64, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: '#E5B842',
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -1.49;
    jerseyGroup.add(innerRing);

    const particleCount = 65;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 7;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#6eb4ff',
      size: 0.032,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const startTime = performance.now();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) * 0.001;

      const popT = Math.min(1, Math.max(0, popRef.current / 0.4));
      const easedPop = 1 - Math.pow(1 - popT, 3);
      const scrollSpin = popRef.current * Math.PI * 2;

      currentFlipRef.current += (targetFlipRef.current - currentFlipRef.current) * 0.14;

      const scale = 0.56 + easedPop * 0.44;
      const popY = (1 - easedPop) * -1.1 + (reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.025);
      const popZ = (1 - easedPop) * -2.2 + easedPop * 0.25;
      const entryTilt = (1 - easedPop) * 0.22;

      jerseyGroup.scale.setScalar(scale);
      jerseyGroup.position.set(0, popY, popZ);
      jerseyGroup.rotation.y = scrollSpin + currentFlipRef.current;
      jerseyGroup.rotation.x = entryTilt;

      // Smoothly interpolate camera distance for detail zoom without hijacking page scroll
      const desiredRadius = zoomedRef.current ? 3.55 : 5.15;
      const currentRadius = camera.position.length();
      if (Math.abs(desiredRadius - currentRadius) > 0.01) {
        const nextRadius = currentRadius + (desiredRadius - currentRadius) * 0.12;
        camera.position.setLength(nextRadius);
      }

      controls.autoRotate = autoOrbitRef.current;
      controls.autoRotateSpeed = 1.6;
      controls.update();

      particles.rotation.y = elapsed * 0.04;
      ringMesh.rotation.z = elapsed * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      frontGeo.dispose();
      backGeo.dispose();
      frontMat.dispose();
      backMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive WebGL 3D iQOO SouL 2026 Jersey"
    />
  );
}
