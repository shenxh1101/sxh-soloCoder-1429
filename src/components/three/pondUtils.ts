import * as THREE from 'three';

export function createPond() {
  const pondGroup = new THREE.Group();

  const outerRadius = 18;
  const innerRadius = 17;
  const height = 8;
  const thickness = 1;

  const wallGeometry = new THREE.CylinderGeometry(
    outerRadius,
    outerRadius - thickness,
    height,
    64,
    1,
    false
  );
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8f4ff,
    roughness: 0.2,
    metalness: 0.5,
    emissive: 0x224466,
    emissiveIntensity: 0.2,
    side: THREE.DoubleSide,
  });
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.position.y = height / 2;
  wall.castShadow = true;
  wall.receiveShadow = true;
  pondGroup.add(wall);

  const bottomGeometry = new THREE.CircleGeometry(outerRadius - thickness, 64);
  const bottomMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a5f7a,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const bottom = new THREE.Mesh(bottomGeometry, bottomMaterial);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.1;
  bottom.receiveShadow = true;
  pondGroup.add(bottom);

  const waterGeometry = new THREE.CircleGeometry(innerRadius, 64);
  const waterMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x00ccff,
    transparent: true,
    opacity: 0.95,
    roughness: 0.1,
    metalness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    emissive: 0x0066aa,
    emissiveIntensity: 0.6,
    side: THREE.DoubleSide,
  });
  const water = new THREE.Mesh(waterGeometry, waterMaterial);
  water.rotation.x = -Math.PI / 2;
  water.position.y = height - 1;
  pondGroup.add(water);

  const rimGeometry = new THREE.TorusGeometry(outerRadius - thickness / 2, thickness / 2, 16, 64);
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    roughness: 0.3,
    metalness: 0.5,
  });
  const rim = new THREE.Mesh(rimGeometry, rimMaterial);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  rim.castShadow = true;
  pondGroup.add(rim);

  return { pondMesh: pondGroup, waterMesh: water, waterMaterial };
}

export function createFeeder() {
  const feederGroup = new THREE.Group();

  const baseGeometry = new THREE.CylinderGeometry(1.8, 2.5, 3, 16);
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x8899aa,
    roughness: 0.3,
    metalness: 0.7,
    emissive: 0x223344,
    emissiveIntensity: 0.3,
  });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.castShadow = true;
  feederGroup.add(base);

  const hopperGeometry = new THREE.ConeGeometry(2.5, 4, 16, 1, true);
  const hopperMaterial = new THREE.MeshStandardMaterial({
    color: 0xaabbcc,
    roughness: 0.2,
    metalness: 0.8,
    emissive: 0x334455,
    emissiveIntensity: 0.2,
    side: THREE.DoubleSide,
  });
  const hopper = new THREE.Mesh(hopperGeometry, hopperMaterial);
  hopper.position.y = 3.5;
  hopper.castShadow = true;
  feederGroup.add(hopper);

  const armGroup = new THREE.Group();

  const armGeometry = new THREE.BoxGeometry(0.4, 0.4, 18);
  const armMaterial = new THREE.MeshStandardMaterial({
    color: 0x667788,
    roughness: 0.3,
    metalness: 0.6,
    emissive: 0x112233,
    emissiveIntensity: 0.3,
  });
  const arm = new THREE.Mesh(armGeometry, armMaterial);
  arm.position.z = 9;
  arm.castShadow = true;
  armGroup.add(arm);

  const nozzleGeometry = new THREE.ConeGeometry(0.5, 1, 8);
  const nozzleMaterial = new THREE.MeshStandardMaterial({
    color: 0x556677,
    roughness: 0.3,
    metalness: 0.7,
  });
  const nozzle = new THREE.Mesh(nozzleGeometry, nozzleMaterial);
  nozzle.position.set(0, -0.5, 17);
  nozzle.rotation.x = Math.PI;
  nozzle.castShadow = true;
  armGroup.add(nozzle);

  const indicatorGeometry = new THREE.SphereGeometry(0.35, 16, 16);
  const indicatorMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
  const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
  indicator.position.set(0, 1, 0);
  armGroup.add(indicator);

  const indicatorLight = new THREE.PointLight(0x00ff88, 0.5, 5);
  indicatorLight.position.set(0, 1, 0);
  armGroup.add(indicatorLight);

  armGroup.position.y = 2;
  feederGroup.add(armGroup);

  return { feederGroup, feederArm: armGroup };
}

export function createParticles() {
  const particleCount = 300;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const velocities = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = 0;
    positions[i + 1] = -100;
    positions[i + 2] = 0;
    velocities[i] = 0;
    velocities[i + 1] = 0;
    velocities[i + 2] = 0;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffcc66,
    size: 0.2,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(geometry, material);

  return { particles, velocities };
}
