import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function MonolithPortal() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 1.5;
    container.appendChild(renderer.domElement);

    const WALNUT_COLOR = 0xA0845C;
    const GOLD_COLOR = 0xFFD700;
    const EMISSIVE_GOLD = 0xCC8800;

    const walnutMat = new THREE.MeshStandardMaterial({
      color: WALNUT_COLOR,
      roughness: 0.3,
      metalness: 0.2
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: GOLD_COLOR,
      metalness: 1.0,
      roughness: 0.1,
      emissive: EMISSIVE_GOLD,
      emissiveIntensity: 0.5
    });

    const mainGroup = new THREE.Group();
    mainGroup.scale.set(1.8, 1.8, 1.8);
    scene.add(mainGroup);

    // 1. Monumental Frame (Multi-tiered Walnut)
    for (let i = 0; i < 3; i++) {
      const scale = 1 - (i * 0.1);
      const depth = 0.5 + (i * 0.1);
      const tier = new THREE.Mesh(
        new THREE.BoxGeometry(4.2 * scale, 6.2 * scale, depth),
        walnutMat
      );
      tier.position.z = i * 0.05;
      mainGroup.add(tier);
    }

    const portalVoid = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 5.2),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    portalVoid.position.z = 0.3;
    mainGroup.add(portalVoid);

    // 2. Complex Lattice Work
    const latticeCount = 12;
    for (let i = 0; i < latticeCount; i++) {
      const xPos = (i / (latticeCount - 1) - 0.5) * 3.2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 5.2, 8), goldMat);
      rod.position.set(xPos, 0, 0.35);
      mainGroup.add(rod);

      for (let j = 0; j < 5; j++) {
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), goldMat);
        node.position.set(xPos, (j / 4 - 0.5) * 5.2, 0.35);
        mainGroup.add(node);
      }
    }

    for (let i = 0; i < 6; i++) {
      const yPos = (i / 5 - 0.5) * 5.2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 3.2, 8), goldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, yPos, 0.35);
      mainGroup.add(bar);
    }

    // 3. Celestial Orbits
    const orbits: { mesh: THREE.Mesh; baseRX: number; baseRY: number; offset: number }[] = [];
    const ringCount = 5;
    for (let i = 0; i < ringCount; i++) {
      const radius = 6 + (i * 1.5);
      const ringGeo = new THREE.TorusGeometry(radius, 0.02, 24, 120);
      const ring = new THREE.Mesh(ringGeo, goldMat);
      const baseRX = Math.random() * Math.PI;
      const baseRY = Math.random() * Math.PI;
      ring.rotation.x = baseRX;
      ring.rotation.y = baseRY;
      scene.add(ring);
      orbits.push({
        mesh: ring,
        baseRX,
        baseRY,
        offset: i * 0.5
      });
    }

    // 4. Particle System (Golden Dust) — everywhere
    const particlesCount = 6000;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: GOLD_COLOR,
      size: 0.04,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Second layer — tiny bright sparks
    const sparkCount = 2000;
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 60;
      sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 50;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.015,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparks);

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const internalLight = new THREE.PointLight(GOLD_COLOR, 8, 12);
    internalLight.position.set(0, 0, 0.5);
    mainGroup.add(internalLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
    rimLight.position.set(5, 5, -5);
    scene.add(rimLight);

    const topLight = new THREE.PointLight(0xffffff, 1);
    topLight.position.set(0, 8, 2);
    scene.add(topLight);

    camera.position.z = 16;

    // Interaction State
    const mouse = { x: 0, y: 0 };
    const targetRotation = { x: 0, y: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    container.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let time = 0;
    let frameId: number;
    function animate() {
      frameId = requestAnimationFrame(animate);
      time += 0.01;

      targetRotation.y = mouse.x * 0.2;
      targetRotation.x = -mouse.y * 0.2;

      mainGroup.rotation.y += (targetRotation.y - mainGroup.rotation.y) * 0.05;
      mainGroup.rotation.x += (targetRotation.x - mainGroup.rotation.x) * 0.05;

      mainGroup.position.y = Math.sin(time * 0.5) * 0.15;

      orbits.forEach((orbit, idx) => {
        orbit.mesh.rotation.x += (orbit.baseRX + mouse.y * (0.6 + idx * 0.25) - orbit.mesh.rotation.x) * 0.03;
        orbit.mesh.rotation.y += (orbit.baseRY + mouse.x * (0.8 + idx * 0.2) - orbit.mesh.rotation.y) * 0.03;
        orbit.mesh.position.x += (-mouse.x * 0.5 * (1 + idx * 0.3) - orbit.mesh.position.x) * 0.02;
        orbit.mesh.position.y += (mouse.y * 0.3 * (1 + idx * 0.2) - orbit.mesh.position.y) * 0.02;
        orbit.mesh.position.z += (-mouse.x * mouse.y * 0.2 - orbit.mesh.position.z) * 0.01;
      });

      const posAttr = particles.geometry.attributes.position;
      const pos = posAttr.array as Float32Array;
      for (let i = 0; i < particlesCount; i++) {
        pos[i * 3 + 1] += Math.sin(time * 0.8 + i * 0.01) * 0.003;
        pos[i * 3] += (mouse.x * 0.015);
        pos[i * 3 + 2] += Math.cos(time * 0.5 + i * 0.005) * 0.002;
      }
      posAttr.needsUpdate = true;

      const sparkAttr = sparks.geometry.attributes.position;
      const spark = sparkAttr.array as Float32Array;
      for (let i = 0; i < sparkCount; i++) {
        spark[i * 3 + 1] += Math.sin(time * 1.2 + i * 0.02) * 0.005;
        spark[i * 3] += (mouse.x * 0.02);
        spark[i * 3 + 2] += Math.cos(time * 0.7 + i * 0.01) * 0.003;
      }
      sparkAttr.needsUpdate = true;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
