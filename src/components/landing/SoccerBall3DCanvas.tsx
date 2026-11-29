'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

// 12 Vértices del Icosaedro Regular (Centros exactos de los 12 Pentágonos del Balón)
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_PENTAGONS = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];

const PENTAGONS: [number, number, number][] = RAW_PENTAGONS.map((v) => {
  const len = Math.hypot(...v);
  return [v[0] / len, v[1] / len, v[2] / len];
});

// 20 Centros de las caras del Icosaedro (Centros exactos de los 20 Hexágonos del Balón)
const HEXAGONS: [number, number, number][] = [];
for (let i = 0; i < 12; i++) {
  for (let j = i + 1; j < 12; j++) {
    const d1 = Math.hypot(
      PENTAGONS[i][0] - PENTAGONS[j][0],
      PENTAGONS[i][1] - PENTAGONS[j][1],
      PENTAGONS[i][2] - PENTAGONS[j][2]
    );
    if (Math.abs(d1 - 1.0515) < 0.05) {
      for (let k = j + 1; k < 12; k++) {
        const d2 = Math.hypot(
          PENTAGONS[i][0] - PENTAGONS[k][0],
          PENTAGONS[i][1] - PENTAGONS[k][1],
          PENTAGONS[i][2] - PENTAGONS[k][2]
        );
        const d3 = Math.hypot(
          PENTAGONS[j][0] - PENTAGONS[k][0],
          PENTAGONS[j][1] - PENTAGONS[k][1],
          PENTAGONS[j][2] - PENTAGONS[k][2]
        );
        if (Math.abs(d2 - 1.0515) < 0.05 && Math.abs(d3 - 1.0515) < 0.05) {
          const cx = (PENTAGONS[i][0] + PENTAGONS[j][0] + PENTAGONS[k][0]) / 3;
          const cy = (PENTAGONS[i][1] + PENTAGONS[j][1] + PENTAGONS[k][1]) / 3;
          const cz = (PENTAGONS[i][2] + PENTAGONS[j][2] + PENTAGONS[k][2]) / 3;
          const cl = Math.hypot(cx, cy, cz);
          HEXAGONS.push([cx / cl, cy / cl, cz / cl]);
        }
      }
    }
  }
}

/**
 * Genera en memoria las texturas esféricas de alta resolución (Albedo y Bump)
 * de un balón oficial de fútbol profesional (icosaedro truncado perfecto),
 * eliminando distorsiones en los polos y añadiendo costuras termoselladas realistas.
 */
function createSoccerTextures(): {
  colorTexture: THREE.CanvasTexture;
  bumpTexture: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const colorCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bumpCtx = bumpCanvas.getContext('2d');

  if (!colorCtx || !bumpCtx) {
    return {
      colorTexture: new THREE.CanvasTexture(colorCanvas),
      bumpTexture: new THREE.CanvasTexture(bumpCanvas),
    };
  }

  const colorImg = colorCtx.createImageData(W, H);
  const bumpImg = bumpCtx.createImageData(W, H);
  const cData = colorImg.data;
  const bData = bumpImg.data;

  // Pre-computar latitud y trigonometría para máxima velocidad de generación
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const py = Math.sin(lat);

    for (let x = 0; x < W; x++) {
      const u = x / W;
      const lon = u * 2 * Math.PI - Math.PI;
      const px = Math.cos(lon) * cosLat;
      const pz = Math.sin(lon) * cosLat;

      // Distancia mínima al pentágono más cercano
      let minDP = 999;
      for (let i = 0; i < 12; i++) {
        const p = PENTAGONS[i];
        const d = (px - p[0]) ** 2 + (py - p[1]) ** 2 + (pz - p[2]) ** 2;
        if (d < minDP) minDP = d;
      }
      minDP = Math.sqrt(minDP);

      // Distancia a los dos hexágonos más cercanos
      let minDH1 = 999;
      let minDH2 = 999;
      for (let j = 0; j < 20; j++) {
        const h = HEXAGONS[j];
        const d = (px - h[0]) ** 2 + (py - h[1]) ** 2 + (pz - h[2]) ** 2;
        if (d < minDH1) {
          minDH2 = minDH1;
          minDH1 = d;
        } else if (d < minDH2) {
          minDH2 = d;
        }
      }
      minDH1 = Math.sqrt(minDH1);
      minDH2 = Math.sqrt(minDH2);

      const dPH = Math.abs(minDP - minDH1);
      const dHH = Math.abs(minDH1 - minDH2);

      const seamThresh = 0.024;
      const isSeam =
        (minDP < 0.38 && dPH < seamThresh) || (minDP >= 0.38 && dHH < seamThresh);
      const isPentagon = !isSeam && minDP < minDH1 * 0.96 && minDP < 0.37;

      const idx = (y * W + x) * 4;

      if (isSeam) {
        // Ranura termosellada oscura, profunda y con sombra oclusiva
        const seamFactor = Math.min(dPH, dHH) / seamThresh; // 0 en el centro, 1 en el borde
        const darkVal = Math.floor(6 + seamFactor * 14);

        cData[idx] = darkVal;
        cData[idx + 1] = darkVal + 4;
        cData[idx + 2] = darkVal + 2;
        cData[idx + 3] = 255;

        // Bump bajo (hendidura)
        const bumpVal = Math.floor(18 + seamFactor * 40);
        bData[idx] = bumpVal;
        bData[idx + 1] = bumpVal;
        bData[idx + 2] = bumpVal;
        bData[idx + 3] = 255;
      } else if (isPentagon) {
        // Pentágono Midnight Stadium con ribete esmeralda vibrante
        const distToEdge = Math.min(dPH, 0.37 - minDP);
        const isRibbon = distToEdge < 0.048;

        if (isRibbon) {
          // Borde fluorescente esmeralda de competición
          cData[idx] = 16;
          cData[idx + 1] = 185;
          cData[idx + 2] = 129;
        } else {
          // Núcleo azabache de estadio (#060B0A) con micro-brillo
          cData[idx] = 6;
          cData[idx + 1] = 11;
          cData[idx + 2] = 10;
        }
        cData[idx + 3] = 255;

        // Abombado pronunciado en el centro del pentágono (panel inflado)
        const puffP = Math.floor(190 + (1 - minDP / 0.37) * 60);
        bData[idx] = puffP;
        bData[idx + 1] = puffP;
        bData[idx + 2] = puffP;
        bData[idx + 3] = 255;
      } else {
        // Hexágono blanco perla de alta competición
        const puffH = Math.floor(205 + (1 - minDH1 / 0.5) * 48);

        // Micro-textura sutil de cuero con grip anti-resbaladizo (dimples)
        const noise = ((x ^ y) % 5 === 0 ? 3 : 0);
        const baseWhite = Math.min(255, 248 + noise);

        cData[idx] = baseWhite;
        cData[idx + 1] = Math.min(255, baseWhite + 2);
        cData[idx + 2] = Math.min(255, baseWhite + 4);
        cData[idx + 3] = 255;

        bData[idx] = puffH;
        bData[idx + 1] = puffH;
        bData[idx + 2] = puffH;
        bData[idx + 3] = 255;
      }
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const colorTexture = new THREE.CanvasTexture(colorCanvas);
  colorTexture.wrapS = THREE.RepeatWrapping;
  colorTexture.wrapT = THREE.ClampToEdgeWrapping;
  colorTexture.minFilter = THREE.LinearMipmapLinearFilter;
  colorTexture.magFilter = THREE.LinearFilter;
  colorTexture.generateMipmaps = true;

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = THREE.RepeatWrapping;
  bumpTexture.wrapT = THREE.ClampToEdgeWrapping;
  bumpTexture.minFilter = THREE.LinearMipmapLinearFilter;
  bumpTexture.magFilter = THREE.LinearFilter;
  bumpTexture.generateMipmaps = true;

  return { colorTexture, bumpTexture };
}

/**
 * Textura de sombra de contacto suave para proyectar en el césped debajo del balón
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    gradient.addColorStop(0, 'rgba(4, 10, 8, 0.85)');
    gradient.addColorStop(0.35, 'rgba(4, 10, 8, 0.5)');
    gradient.addColorStop(0.7, 'rgba(16, 185, 129, 0.08)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Partícula suave circular para la atmósfera nocturna de estadio
 */
function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, 'rgba(52, 211, 153, 0.9)');
    grad.addColorStop(0.4, 'rgba(16, 185, 129, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

export function SoccerBall3DCanvas({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Verificación rápida de WebGL
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGL(false);
        return;
      }
    } catch {
      setHasWebGL(false);
      return;
    }

    // 2. Escena, Cámara y Renderer con Tone Mapping cinematográfico
    const scene = new THREE.Scene();
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 340;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.appendChild(renderer.domElement);

    // 3. Sistema de Iluminación de Estadio Multidireccional
    const ambientLight = new THREE.AmbientLight(0x064e3b, 1.4);
    scene.add(ambientLight);

    // Reflector principal blanco de estadio (Key Light superior frío)
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(5, 6, 4.5);
    scene.add(keyLight);

    // Reflector lateral de relleno suave
    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.2);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    // Rim Light vibrante verde esmeralda (recorta el contorno del balón en la oscuridad)
    const rimLight = new THREE.DirectionalLight(0x10b981, 4.2);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    // Luz de rebote inferior verde menta desde el césped
    const grassBounceLight = new THREE.PointLight(0x34d399, 1.8, 12);
    grassBounceLight.position.set(0, -3.5, 2);
    scene.add(grassBounceLight);

    // 4. Balón de Fútbol con Material Físico PBR de Alta Competición
    const { colorTexture, bumpTexture } = createSoccerTextures();
    const ballGeometry = new THREE.SphereGeometry(1.66, 64, 64);
    const ballMaterial = new THREE.MeshPhysicalMaterial({
      map: colorTexture,
      bumpMap: bumpTexture,
      bumpScale: 0.045,
      roughness: 0.3,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      sheen: 0.35,
      sheenColor: new THREE.Color(0x10b981),
    });

    const soccerBall = new THREE.Mesh(ballGeometry, ballMaterial);
    soccerBall.rotation.x = 0.25;
    soccerBall.rotation.y = 0.6;
    scene.add(soccerBall);

    // 5. Sombra de Contacto Suave (Proyección sobre el césped)
    const shadowTexture = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.8, 2.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -2.1;
    scene.add(shadowMesh);

    // 6. Atmósfera de Estadio: Partículas flotantes sutiles de luz
    const particleTexture = createParticleTexture();
    const particleCount = 20;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds: number[] = [];

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.1 + Math.random() * 0.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
      particleSpeeds.push(0.003 + Math.random() * 0.006);
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      map: particleTexture,
      size: 0.2,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 7. Interacción Drag & Toss con Inercia Física (Mouse & Touch)
    let isDragging = false;
    let previousPointerX = 0;
    let previousPointerY = 0;
    let velocityX = 0;
    let velocityY = 0.006;
    let mouseTiltX = 0;
    let mouseTiltY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      previousPointerX = e.clientX;
      previousPointerY = e.clientY;
      velocityX = 0;
      velocityY = 0;
      container.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      // Normalizar posición del mouse acotada de -1 a 1 en la ventana
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, -(e.clientY / window.innerHeight) * 2 + 1));
      mouseTiltX = ny * 0.18; // Leve inclinación angular en X
      mouseTiltY = nx * 0.22; // Leve orientación angular en Y

      if (!isDragging) return;

      const deltaX = e.clientX - previousPointerX;
      const deltaY = e.clientY - previousPointerY;

      previousPointerX = e.clientX;
      previousPointerY = e.clientY;

      // Actualizar rotación y velocidad angular
      const rotSpeed = 0.008;
      soccerBall.rotation.y += deltaX * rotSpeed;
      soccerBall.rotation.x += deltaY * rotSpeed;

      velocityX = deltaY * rotSpeed;
      velocityY = deltaX * rotSpeed;
    };

    const onPointerUp = () => {
      if (isDragging) {
        isDragging = false;
        container.style.cursor = 'grab';
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // 8. Bucle de Animación con Inercia Física y Levitación Suave
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Levitación senoidal suave y contenida
      const levitation = Math.sin(elapsed * 1.5) * 0.07;
      soccerBall.position.y = levitation;

      // Sincronizar sombra con la altura de levitación
      shadowMesh.scale.set(1 - levitation * 0.25, 1 - levitation * 0.25, 1);
      shadowMat.opacity = 0.75 - levitation * 0.35;

      // El centro del balón permanece fijo en X para no salirse jamás del marco
      soccerBall.position.x = 0;

      // Física de giro e inercia al arrastrar
      if (!isDragging) {
        // Amortiguación suave de la inercia (fricción)
        velocityX *= 0.95;
        velocityY *= 0.95;

        // Mantener velocidad de crucero elegante mínima
        if (Math.abs(velocityY) < 0.004) {
          velocityY = 0.004;
        }

        soccerBall.rotation.x += velocityX + (mouseTiltX * 0.01);
        soccerBall.rotation.y += velocityY + (mouseTiltY * 0.005);
      }

      // Rotación armónica de las partículas atmosféricas
      particles.rotation.y += 0.0015;
      particles.rotation.x = Math.sin(elapsed * 0.5) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Observer reactivo
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    // 10. Limpieza estricta de memoria al desmontar
    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      resizeObserver.disconnect();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      ballGeometry.dispose();
      ballMaterial.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      colorTexture.dispose();
      bumpTexture.dispose();
      shadowTexture.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  if (!hasWebGL) {
    return (
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto flex items-center justify-center">
        <div className="w-56 h-56 rounded-full bg-gradient-to-tr from-emerald-950 via-slate-900 to-emerald-600 border-2 border-emerald-500/30 shadow-[0_0_60px_-15px_rgba(16,185,129,0.5)] flex items-center justify-center text-emerald-400 font-black text-6xl">
          ⚽
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full max-w-[260px] sm:max-w-[300px] aspect-square mx-auto flex items-center justify-center select-none pointer-events-auto ${className}`}
    >
      {/* Halo de luz de estadio nocturno proyectado en el césped */}
      <div
        className="absolute inset-4 rounded-full bg-emerald-500/15 blur-[60px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-12 rounded-full bg-emerald-400/10 blur-[35px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Contenedor del Canvas Three.js con cursor interactivo */}
      <div
        ref={mountRef}
        className="w-full h-full relative z-10 cursor-grab active:cursor-grabbing flex items-center justify-center touch-none"
        aria-label="Balón de fútbol 3D oficial — interactúa arrastrando con el mouse o touch"
        role="img"
      />
    </div>
  );
}
