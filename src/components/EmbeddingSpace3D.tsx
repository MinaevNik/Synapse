import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CLUSTER_COLORS,
  type EmbeddingNode,
} from '../engine/embeddings3d';
import type { Language } from '../i18n/translations';

interface EmbeddingSpace3DProps {
  nodes: EmbeddingNode[];
  selectedId: string;
  neighborIds: string[];
  arithmeticVector?: {
    a?: EmbeddingNode;
    b?: EmbeddingNode;
    c?: EmbeddingNode;
    result?: EmbeddingNode;
  } | null;
  autoRotate: boolean;
  lang: Language;
  onSelect: (node: EmbeddingNode) => void;
}

interface ProjectedLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  visible: boolean;
  isSelected: boolean;
  isNeighbor: boolean;
  color: string;
}

export const EmbeddingSpace3D: React.FC<EmbeddingSpace3DProps> = ({
  nodes,
  selectedId,
  neighborIds,
  arithmeticVector,
  autoRotate,
  lang,
  onSelect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);

  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  const neighborIdsRef = useRef(neighborIds);
  neighborIdsRef.current = neighborIds;

  const langRef = useRef(lang);
  langRef.current = lang;

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      setWebglError('WebGL is unavailable in this browser context.');
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(6.2, 4.4, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;

    // Subtle 3D Grid & Axes
    const grid = new THREE.GridHelper(10, 10, 0x1e293b, 0x0f172a);
    grid.position.y = -3.4;
    scene.add(grid);

    const axesMaterial = new THREE.LineBasicMaterial({
      color: 0x334155,
      transparent: true,
      opacity: 0.45,
    });
    const axesGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.5, 0, 0),
      new THREE.Vector3(4.5, 0, 0),
      new THREE.Vector3(0, -4.5, 0),
      new THREE.Vector3(0, 4.5, 0),
      new THREE.Vector3(0, 0, -4.5),
      new THREE.Vector3(0, 0, 4.5),
    ]);
    const axesLines = new THREE.LineSegments(axesGeo, axesMaterial);
    scene.add(axesLines);

    // Ambient + Point Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const pLight = new THREE.PointLight(0x38bdf8, 1.8, 30);
    pLight.position.set(5, 6, 5);
    scene.add(pLight);

    // Create Node Meshes
    const sphereGeo = new THREE.SphereGeometry(0.14, 20, 20);
    const meshes: Array<{ mesh: THREE.Mesh; node: EmbeddingNode }> = [];

    nodes.forEach((node) => {
      const color = new THREE.Color(CLUSTER_COLORS[node.cluster]);
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.2,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(node.coords[0], node.coords[1], node.coords[2]);
      mesh.userData = { node };
      scene.add(mesh);
      meshes.push({ mesh, node });
    });

    // Dynamic neighbor connection lines
    const lineGroup = new THREE.Group();
    scene.add(lineGroup);

    const rebuildLines = () => {
      while (lineGroup.children.length > 0) {
        const child = lineGroup.children[0] as THREE.Line;
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
        lineGroup.remove(child);
      }

      const sel = nodes.find((n) => n.id === selectedIdRef.current);
      if (sel) {
        const selVec = new THREE.Vector3(...sel.coords);
        neighborIdsRef.current.forEach((nid) => {
          const target = nodes.find((n) => n.id === nid);
          if (!target) return;
          const geo = new THREE.BufferGeometry().setFromPoints([
            selVec,
            new THREE.Vector3(...target.coords),
          ]);
          const mat = new THREE.LineBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.55,
          });
          lineGroup.add(new THREE.Line(geo, mat));
        });
      }

      if (arithmeticVector?.a && arithmeticVector?.b && arithmeticVector?.c && arithmeticVector?.result) {
        const pts = [
          new THREE.Vector3(...arithmeticVector.a.coords),
          new THREE.Vector3(...arithmeticVector.b.coords),
          new THREE.Vector3(...arithmeticVector.c.coords),
          new THREE.Vector3(...arithmeticVector.result.coords),
        ];
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.85,
        });
        lineGroup.add(new THREE.Line(geo, mat));
      }
    };

    rebuildLines();

    // Raycaster for click selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes.map((m) => m.mesh));
      if (hits.length > 0) {
        const hitNode = hits[0].object.userData.node as EmbeddingNode | undefined;
        if (hitNode) onSelectRef.current(hitNode);
      }
    };
    renderer.domElement.addEventListener('click', handleClick);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animId = 0;
    let frameCounter = 0;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 0.65;
      controls.update();

      // Update mesh scales based on selection
      meshes.forEach(({ mesh, node }) => {
        const isSel = node.id === selectedIdRef.current;
        const isNb = neighborIdsRef.current.includes(node.id);
        const targetScale = isSel ? 1.65 : isNb ? 1.25 : 0.95;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
      });

      renderer.render(scene, camera);

      // Update HTML projected labels every 2 frames for crisp typography at 60fps
      frameCounter++;
      if (frameCounter % 2 === 0 && container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const nextLabels: ProjectedLabel[] = meshes.map(({ node }) => {
          tempVec.set(node.coords[0], node.coords[1], node.coords[2]);
          tempVec.project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const isSelected = node.id === selectedIdRef.current;
          const isNeighbor = neighborIdsRef.current.includes(node.id);
          return {
            id: node.id,
            text: node[langRef.current],
            x,
            y,
            visible: tempVec.z < 1 && (isSelected || isNeighbor || node.isCustom || Math.abs(tempVec.x) < 0.85),
            isSelected,
            isNeighbor,
            color: CLUSTER_COLORS[node.cluster],
          };
        });
        setLabels(nextLabels);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('click', handleClick);
      controls.dispose();
      sphereGeo.dispose();
      axesGeo.dispose();
      axesMaterial.dispose();
      meshes.forEach(({ mesh }) => {
        (mesh.material as THREE.Material).dispose();
      });
      while (lineGroup.children.length > 0) {
        const child = lineGroup.children[0] as THREE.Line;
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
        lineGroup.remove(child);
      }
      renderer.dispose();
    };
  }, [nodes, selectedId, neighborIds, arithmeticVector]);

  if (webglError) {
    return (
      <div className="h-[440px] flex items-center justify-center rounded-xl bg-[#040508] border border-white/10 text-xs font-mono text-slate-400">
        {webglError}
      </div>
    );
  }

  return (
    <div className="relative w-full h-[440px] sm:h-[490px] rounded-xl overflow-hidden bg-[#040508]/95 border border-white/[0.08]">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Crisp Projected HTML Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map((lbl) => {
          if (!lbl.visible) return null;
          return (
            <button
              key={lbl.id}
              onClick={() => {
                const found = nodes.find((n) => n.id === lbl.id);
                if (found) onSelect(found);
              }}
              style={{
                transform: `translate(${lbl.x}px, ${lbl.y - 14}px) translate(-50%, -100%)`,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap transition-opacity cursor-pointer ${
                lbl.isSelected
                  ? 'bg-sky-500/30 border border-sky-300 text-white font-semibold z-20 shadow-lg'
                  : lbl.isNeighbor
                  ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 z-10'
                  : 'bg-[#06080D]/75 border border-white/[0.08] text-slate-300/85 hover:text-white'
              }`}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full mr-1"
                style={{ backgroundColor: lbl.color }}
              />
              {lbl.text}
            </button>
          );
        })}
      </div>

      {/* HUD Overlay */}
      <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-[#040508]/80 border border-white/[0.08] text-[10px] font-mono text-slate-400">
        {lang === 'ru'
          ? 'Вращайте мышью · Скролл = зум · Клик по точке = связи'
          : 'Drag to orbit · Scroll to zoom · Click node to inspect'}
      </div>
    </div>
  );
};
