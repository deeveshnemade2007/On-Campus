import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * CampusThreeCanvas
 * Lightweight, GPU-friendly Three.js WebGL scene for the NMIET On Campus portal.
 * Renders a subtle 3D geometric campus core + orbital particle field with mouse parallax.
 */
export default function CampusThreeCanvas({ variant = 'ambient', className = '' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Respect reduced motion preference
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let renderer;
    let scene;
    let camera;
    let animationFrameId;

    try {
      scene = new THREE.Scene();
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
      camera.position.z = variant === 'hero' ? 5.2 : 7.5;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);

      // Core wireframe icosahedron (representing interconnected 8 engineering departments)
      const coreGeo = new THREE.IcosahedronGeometry(variant === 'hero' ? 1.45 : 1.9, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        wireframe: true,
        transparent: true,
        opacity: variant === 'hero' ? 0.28 : 0.12,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      if (variant === 'hero') {
        coreMesh.position.set(1.8, 0.1, 0);
      }
      scene.add(coreMesh);

      // Outer orbital torus ring
      const ringGeo = new THREE.TorusGeometry(variant === 'hero' ? 2.1 : 2.8, 0.015, 16, 100);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: variant === 'hero' ? 0.35 : 0.15,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 3;
      ringMesh.position.copy(coreMesh.position);
      scene.add(ringMesh);

      // Particle field
      const particleCount = variant === 'hero' ? 160 : 220;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: variant === 'hero' ? 0.045 : 0.035,
        transparent: true,
        opacity: 0.45,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Mouse parallax state
      const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
      const onMouseMove = (e) => {
        mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
        mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 0.6;
      };
      window.addEventListener('mousemove', onMouseMove, { passive: true });

      const onResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const startTime = performance.now();
      const tick = () => {
        const elapsed = (performance.now() - startTime) * 0.001;

        if (!prefersReducedMotion) {
          coreMesh.rotation.y = elapsed * 0.18;
          coreMesh.rotation.x = Math.sin(elapsed * 0.15) * 0.2;
          ringMesh.rotation.z = -elapsed * 0.12;
          particles.rotation.y = elapsed * 0.03;

          mouse.x += (mouse.targetX - mouse.x) * 0.05;
          mouse.y += (mouse.targetY - mouse.y) * 0.05;
          camera.position.x = mouse.x;
          camera.position.y = -mouse.y;
          camera.lookAt(0, 0, 0);
        }

        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(tick);
      };
      tick();

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', onResize);
        coreGeo.dispose();
        coreMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        particleGeo.dispose();
        particleMat.dispose();
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      // Graceful fallback if WebGL is disabled
      return undefined;
    }
  }, [variant]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    />
  );
}
