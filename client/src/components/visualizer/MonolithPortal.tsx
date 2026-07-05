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
    const orbits: { mesh: THREE.Mesh; speedX: number; speedY: number }[] = [];
    const ringCount = 4;
    for (let i = 0; i < ringCount; i++) {
      const radius = 4 + (i * 0.8);
      const ringGeo = new THREE.TorusGeometry(radius, 0.015, 16, 100);
      const ring = new THREE.Mesh(ringGeo, goldMat);
      ring.rotation.x = Math.random() * Math.PI;
      ring.rotation.y = Math.random() * Math.PI;
      scene.add(ring);
      orbits.push({
        mesh: ring,
        speedX: (Math.random() - 0.5) * 0.01,
        speedY: (Math.random() - 0.5) * 0.01
      });
    }

    // 4. Particle System (Golden Dust)
    const particlesCount = 1500;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: GOLD_COLOR,
      size: 0.025,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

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

    camera.position.z = 10;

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

      orbits.forEach(orbit => {
        orbit.mesh.rotation.x += orbit.speedX;
        orbit.mesh.rotation.y += orbit.speedY;
      });

      const posAttr = particles.geometry.attributes.position;
      const pos = posAttr.array as Float32Array;
      for (let i = 0; i < particlesCount; i++) {
        pos[i * 3 + 1] += Math.sin(time + i) * 0.002;
        pos[i * 3] += (mouse.x * 0.01);
      }
      posAttr.needsUpdate = true;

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
