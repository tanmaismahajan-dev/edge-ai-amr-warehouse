import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.position.set(16, 14, 18);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(12, 20, 10);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(24, 24, 0x334155, 0x1e293b);
    scene.add(grid);

    const rackGeo = new THREE.BoxGeometry(1.4, 2.6, 4.2);
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 });
    const rackPositions: [number, number][] = [
      [-6, -5],
      [-6, 5],
      [0, -5],
      [0, 5],
      [6, -5],
      [6, 5],
    ];
    rackPositions.forEach(([x, z]) => {
      const rack = new THREE.Mesh(rackGeo, rackMat);
      rack.position.set(x, 1.3, z);
      scene.add(rack);
    });

    const amrGeo = new THREE.BoxGeometry(0.9, 0.45, 1.1);
    const amrColors = [0x10b981, 0xf59e0b, 0x06b6d4, 0xec4899];
    const amrs = amrColors.map((color, i) => {
      const mesh = new THREE.Mesh(
        amrGeo,
        new THREE.MeshStandardMaterial({ color, roughness: 0.35 })
      );
      mesh.position.set(-9 + i * 6, 0.225, 0);
      scene.add(mesh);
      return { mesh, speed: 0.035 + i * 0.008, phase: i * 1.5 };
    });

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = performance.now() * 0.001;
      amrs.forEach((amr, idx) => {
        amr.mesh.position.x = Math.sin(t * (0.6 + idx * 0.1) + amr.phase) * 9;
        amr.mesh.position.z = Math.cos(t * (0.4 + idx * 0.08) + amr.phase) * 2.2;
      });
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          padding: '10px 14px',
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid #334155',
          borderRadius: 8,
          fontSize: 13,
        }}
      >
        <strong>Edge-AI AMR Warehouse Simulation</strong>
        <div style={{ color: '#94a3b8', marginTop: 4 }}>
          Distributed Fleet Coordination (4 Active AMRs)
        </div>
      </div>
    </div>
  );
}
