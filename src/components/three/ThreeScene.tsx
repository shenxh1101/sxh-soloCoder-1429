import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { useAppStore } from '@/store/useAppStore';
import { WaterQualityLabel } from './WaterQualityLabel';
import { createPond, createFeeder, createParticles } from './pondUtils';

interface PondObjects {
  group: THREE.Group;
  water: THREE.Mesh;
  waterMaterial: THREE.MeshPhysicalMaterial;
  feeder: THREE.Group;
  feederArm: THREE.Group;
  particles: THREE.Points;
  particleVelocities: Float32Array;
  isFeeding: boolean;
  feedStartTime: number;
  alarmPhase: number;
  originalWaterColor: THREE.Color;
}

export function ThreeScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const labelRendererRef = useRef<CSS2DRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const pondObjectsRef = useRef<PondObjects[]>([]);
  const animationIdRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const ponds = useAppStore(state => state.ponds);
  const calculateFeedingAmount = useAppStore(state => state.calculateFeedingAmount);

  const createScene = useCallback(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f2847);
    scene.fog = new THREE.Fog(0x0f2847, 120, 300);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      50,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 70, 90);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0';
    labelRenderer.domElement.style.left = '0';
    labelRenderer.domElement.style.pointerEvents = 'none';
    containerRef.current.appendChild(labelRenderer.domElement);
    labelRendererRef.current = labelRenderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 40;
    controls.maxDistance = 200;
    controls.maxPolarAngle = Math.PI / 2.1;
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0x6080a0, 0.8);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(30, 80, 30);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 500;
    mainLight.shadow.camera.left = -100;
    mainLight.shadow.camera.right = 100;
    mainLight.shadow.camera.top = 100;
    mainLight.shadow.camera.bottom = -100;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x00a8ff, 0.3);
    fillLight.position.set(-50, 50, -50);
    scene.add(fillLight);

    const groundGeometry = new THREE.PlaneGeometry(300, 300);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x122845,
      roughness: 0.9,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const gridHelper = new THREE.GridHelper(200, 40, 0x00d4aa, 0x1a3a5c);
    gridHelper.position.y = 0.01;
    (gridHelper.material as THREE.Material).opacity = 0.5;
    (gridHelper.material as THREE.Material).transparent = true;
    scene.add(gridHelper);

    const pondObjects: PondObjects[] = [];

    ponds.forEach((pondData, index) => {
      const pondGroup = new THREE.Group();
      pondGroup.position.set(pondData.position.x, 0, pondData.position.z);

      const { pondMesh, waterMesh, waterMaterial } = createPond();
      pondGroup.add(pondMesh);

      const pointLight = new THREE.PointLight(0x00aaff, 0.8, 50);
      pointLight.position.set(0, 12, 0);
      pondGroup.add(pointLight);

      const { feederGroup, feederArm } = createFeeder();
      feederGroup.position.y = 15;
      pondGroup.add(feederGroup);

      const { particles, velocities } = createParticles();
      particles.position.y = 12;
      pondGroup.add(particles);

      scene.add(pondGroup);

      const labelDiv = document.createElement('div');
      labelDiv.style.marginTop = '-10px';
      const label = new CSS2DObject(labelDiv);
      label.position.set(0, 25, 0);
      pondGroup.add(label);

      pondObjects.push({
        group: pondGroup,
        water: waterMesh,
        waterMaterial,
        feeder: feederGroup,
        feederArm,
        particles,
        particleVelocities: velocities,
        isFeeding: false,
        feedStartTime: 0,
        alarmPhase: 0,
        originalWaterColor: waterMaterial.color.clone(),
      });
    });

    pondObjectsRef.current = pondObjects;

    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer || !labelRenderer) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      labelRenderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [ponds]);

  const animate = useCallback(() => {
    animationIdRef.current = requestAnimationFrame(animate);
    timeRef.current += 0.016;

    const pondObjects = pondObjectsRef.current;
    const time = timeRef.current;

    pondObjects.forEach((pondObj, index) => {
      const pondData = ponds[index];
      if (!pondData) return;

      const waveOffset = index * 0.5;
      const positions = (pondObj.water.geometry as THREE.BufferGeometry).attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const z = positions.getZ(i);
        if (Math.abs(z) < 0.01) continue;
        const dist = Math.sqrt(x * x + y * y);
        const wave = Math.sin(dist * 0.3 + time * 2 + waveOffset) * 0.1;
        positions.setZ(i, wave);
      }
      (positions as THREE.BufferAttribute).needsUpdate = true;

      if (pondObj.isFeeding) {
        const feedElapsed = time - pondObj.feedStartTime;
        const rotationSpeed = Math.min(feedElapsed * 2, 8);
        pondObj.feederArm.rotation.y += rotationSpeed * 0.05;

        const positionsAttr = pondObj.particles.geometry.attributes.position as THREE.BufferAttribute;
        const posArray = positionsAttr.array as Float32Array;
        const velArray = pondObj.particleVelocities;

        if (feedElapsed < 3) {
          for (let i = 0; i < posArray.length; i += 3) {
            if (posArray[i + 1] < -5) {
              const angle = Math.random() * Math.PI * 2;
              const radius = Math.random() * 0.5;
              posArray[i] = Math.cos(angle) * radius;
              posArray[i + 1] = 0;
              posArray[i + 2] = Math.sin(angle) * radius;
              velArray[i] = Math.cos(angle) * (2 + Math.random() * 2);
              velArray[i + 1] = 1 + Math.random() * 2;
              velArray[i + 2] = Math.sin(angle) * (2 + Math.random() * 2);
            }
          }
        }

        for (let i = 0; i < posArray.length; i += 3) {
          posArray[i] += velArray[i] * 0.1;
          posArray[i + 1] += velArray[i + 1] * 0.1;
          posArray[i + 2] += velArray[i + 2] * 0.1;
          velArray[i + 1] -= 0.05;
        }
        positionsAttr.needsUpdate = true;

        if (feedElapsed > 5) {
          pondObj.isFeeding = false;
          const posArr = (pondObj.particles.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
          for (let i = 0; i < posArr.length; i += 3) {
            posArr[i + 1] = -100;
          }
          (pondObj.particles.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        }
      }

      if (pondData.isAlarm) {
        pondObj.alarmPhase += 0.15;
        const pulse = (Math.sin(pondObj.alarmPhase) + 1) / 2;
        const alarmColor = new THREE.Color(0xff4757);
        const blendedColor = pondObj.originalWaterColor.clone().lerp(alarmColor, 0.3 + pulse * 0.7);
        pondObj.waterMaterial.color.copy(blendedColor);
        pondObj.waterMaterial.emissive = new THREE.Color(0xff0000).multiplyScalar(pulse * 0.3);
      } else {
        if (pondObj.waterMaterial.color.getHex() !== pondObj.originalWaterColor.getHex()) {
          pondObj.waterMaterial.color.lerp(pondObj.originalWaterColor, 0.1);
          pondObj.waterMaterial.emissive = new THREE.Color(0x000000);
        }
      }
    });

    controlsRef.current?.update();
    rendererRef.current?.render(sceneRef.current!, cameraRef.current!);
    labelRendererRef.current?.render(sceneRef.current!, cameraRef.current!);
  }, [ponds]);

  const triggerFeeding = useCallback((pondId: number) => {
    const pondIndex = pondId - 1;
    const pondObj = pondObjectsRef.current[pondIndex];
    if (pondObj) {
      pondObj.isFeeding = true;
      pondObj.feedStartTime = timeRef.current;
    }
  }, []);

  useEffect(() => {
    (window as unknown as { triggerFeeding?: (id: number) => void }).triggerFeeding = triggerFeeding;
  }, [triggerFeeding]);

  useEffect(() => {
    const cleanup = createScene();
    animate();

    return () => {
      if (cleanup) cleanup();
      cancelAnimationFrame(animationIdRef.current);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [createScene, animate]);

  useEffect(() => {
    pondObjectsRef.current.forEach((pondObj, index) => {
      const pondData = ponds[index];
      if (!pondData) return;

      const labelDiv = pondObj.group.children.find(
        (child): child is CSS2DObject => child instanceof CSS2DObject
      );
      if (labelDiv && labelDiv.element instanceof HTMLElement) {
        const suggestedAmount = calculateFeedingAmount(pondData.id);
        labelDiv.element.innerHTML = '';
        const widget = document.createElement('div');
        widget.innerHTML = WaterQualityLabel({
          pondName: pondData.name,
          temperature: pondData.waterQuality.temperature,
          dissolvedOxygen: pondData.waterQuality.dissolvedOxygen,
          ph: pondData.waterQuality.ph,
          ammonia: pondData.waterQuality.ammoniaNitrogen,
          isAlarm: pondData.isAlarm,
          alarmType: pondData.alarmType,
          suggestedAmount,
        });
        labelDiv.element.appendChild(widget.firstElementChild as Node);
      }
    });
  }, [ponds, calculateFeedingAmount]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative"
      style={{ minHeight: '100vh' }}
    />
  );
}
