import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as THREE from 'three';

export default function HeroSection() {
  const threeContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = threeContainerRef.current;
    if (!container) return;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xC49A3C, 2.5, 100);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const group = new THREE.Group();

    const doorGeom = new THREE.BoxGeometry(2, 4, 0.15);
    const doorMat = new THREE.MeshPhongMaterial({ color: 0x1A1208, shininess: 30 });
    group.add(new THREE.Mesh(doorGeom, doorMat));

    const inlayGeom = new THREE.BoxGeometry(0.04, 3.6, 0.17);
    const goldMat = new THREE.MeshPhongMaterial({ color: 0xC49A3C, shininess: 120 });

    const leftInlay = new THREE.Mesh(inlayGeom, goldMat);
    leftInlay.position.x = -0.55;
    group.add(leftInlay);

    const rightInlay = new THREE.Mesh(inlayGeom, goldMat);
    rightInlay.position.x = 0.55;
    group.add(rightInlay);

    scene.add(group);
    camera.position.z = 5.5;

    let mouseX = 0, mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) - 0.5;
      mouseY = (e.clientY / window.innerHeight) - 0.5;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      group.rotation.y += (mouseX * 0.8 - group.rotation.y) * 0.05;
      group.rotation.x += (mouseY * 0.4 - group.rotation.x) * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <section className="relative h-screen w-full bg-walnut flex items-center justify-center overflow-hidden">
      <div ref={threeContainerRef} className="absolute inset-0 z-0 opacity-40" />
      <div className="relative z-10 flex flex-col items-center text-center px-margin-mobile text-ivory max-w-4xl">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="font-display text-4xl md:text-7xl uppercase tracking-widest font-bold mb-4"
        >
          KNM Doors-Tec
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-serif text-lg md:text-2xl text-accent italic mb-8"
        >
          Crafting Monumental Architectural Masterpieces
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link to="/showrooms" className="bg-accent text-walnut uppercase tracking-widest text-xs font-sans font-bold px-8 py-4 hover:bg-white hover:text-walnut transition-all duration-300">
            Explore Collection
          </Link>
          <Link to="/visualizer" className="border border-white/40 text-white uppercase tracking-widest text-xs font-sans font-bold px-8 py-4 hover:border-accent hover:text-accent transition-all duration-300">
            Door Visualizer
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
