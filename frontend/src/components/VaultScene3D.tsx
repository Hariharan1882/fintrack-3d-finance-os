import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface VaultScene3DProps {
  className?: string;
  compact?: boolean;
}

export function VaultScene3D({ className = '', compact = false }: VaultScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      const width = container.clientWidth || 320;
      const height = container.clientHeight || 260;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.z = compact ? 5.6 : 5.1;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Lighting
      scene.add(new THREE.AmbientLight(0xd1fae5, 0.85));
      const keyLight = new THREE.DirectionalLight(0x34d399, 2.2);
      keyLight.position.set(5, 6, 5);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0x22d3ee, 2.4, 20);
      rimLight.position.set(-4, -2, 3);
      scene.add(rimLight);

      const group = new THREE.Group();
      scene.add(group);

      // Core 3D emerald crystal icosahedron
      const coreGeo = new THREE.IcosahedronGeometry(compact ? 1.0 : 1.15, 0);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x064e3b,
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.16,
        transparent: true,
        opacity: 0.9,
        flatShading: true,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      group.add(core);

      // Wireframe shell
      const wireGeo = new THREE.IcosahedronGeometry(compact ? 1.24 : 1.42, 0);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        wireframe: true,
        transparent: true,
        opacity: 0.36,
      });
      const wire = new THREE.Mesh(wireGeo, wireMat);
      group.add(wire);

      // Gyroscopic orbital rings
      const ring1Geo = new THREE.TorusGeometry(compact ? 1.65 : 1.88, 0.032, 16, 80);
      const ring1Mat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.65,
        metalness: 0.8,
        roughness: 0.2,
      });
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.x = Math.PI * 0.34;
      group.add(ring1);

      const ring2Geo = new THREE.TorusGeometry(compact ? 1.92 : 2.18, 0.02, 16, 80);
      const ring2Mat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x0891b2,
        emissiveIntensity: 0.55,
        metalness: 0.75,
        roughness: 0.25,
      });
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.x = -Math.PI * 0.28;
      ring2.rotation.y = Math.PI * 0.22;
      group.add(ring2);

      // Orbiting metallic nodes
      const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0xa7f3d0,
        emissive: 0x10b981,
        emissiveIntensity: 0.8,
        metalness: 0.9,
        roughness: 0.15,
      });
      const nodes: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const node = new THREE.Mesh(nodeGeo, nodeMat);
        nodes.push(node);
        group.add(node);
      }

      // Ambient particle field
      const particleCount = compact ? 70 : 120;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const r = 2.4 + Math.random() * 2.2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0x34d399,
        size: 0.045,
        transparent: true,
        opacity: 0.72,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      const pointer = { x: 0, y: 0 };
      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      };
      container.addEventListener('pointermove', onPointerMove);

      const onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 320;
        const h = container.clientHeight || 260;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        core.rotation.y = t * 0.42;
        core.rotation.x = Math.sin(t * 0.3) * 0.25;
        wire.rotation.y = -t * 0.25;
        wire.rotation.z = t * 0.16;

        ring1.rotation.z = t * 0.35;
        ring2.rotation.z = -t * 0.28;
        ring2.rotation.y = Math.PI * 0.22 + Math.sin(t * 0.4) * 0.2;

        nodes.forEach((node, idx) => {
          const angle = t * 0.55 + (idx * Math.PI * 2) / nodes.length;
          const rad = compact ? 1.65 : 1.88;
          node.position.set(
            Math.cos(angle) * rad,
            Math.sin(angle * 1.4) * 0.55,
            Math.sin(angle) * rad
          );
          node.rotation.x = t * 1.1;
          node.rotation.y = t * 0.8;
        });

        particles.rotation.y = t * 0.06;
        group.rotation.y += (pointer.x * 0.45 - group.rotation.y) * 0.05;
        group.rotation.x += (-pointer.y * 0.28 - group.rotation.x) * 0.05;
        group.position.y = Math.sin(t * 1.1) * 0.09;

        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        container.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        renderer?.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        wireGeo.dispose();
        wireMat.dispose();
        ring1Geo.dispose();
        ring1Mat.dispose();
        ring2Geo.dispose();
        ring2Mat.dispose();
        nodeGeo.dispose();
        nodeMat.dispose();
        pGeo.dispose();
        pMat.dispose();
      };
    } catch {
      setWebglFailed(true);
      if (renderer) renderer.dispose();
    }
  }, [compact]);

  if (webglFailed) {
    // Graceful CSS 3D fallback when WebGL is disabled
    return (
      <div className={`relative flex items-center justify-center ${className}`} aria-hidden="true">
        <div className="relative w-44 h-44 animate-float-3d" style={{ transformStyle: 'preserve-3d' }}>
          <div className="absolute inset-4 rounded-full border-2 border-emerald-400/50 shadow-[0_0_50px_rgba(16,185,129,0.45)]" style={{ transform: 'rotateX(65deg)' }} />
          <div className="absolute inset-1 rounded-full border border-cyan-400/45" style={{ transform: 'rotateY(65deg)' }} />
          <div className="absolute inset-10 rounded-2xl rotate-45 bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-900 shadow-[0_0_60px_rgba(16,185,129,0.65)]" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none ${className}`}
      role="img"
      aria-label="Interactive 3D FinTrack emerald financial vault"
    />
  );
}
