import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { GameWorld } from '../data/games';
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
} from '../shaders/worldAtmosphere.glsl';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface AtmosphereCanvasProps {
  world: GameWorld;
  paused: boolean;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function AtmosphereCanvas({ world, paused }: AtmosphereCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const targetRef = useRef({
    bg: new THREE.Color(world.theme.bgCanvas),
    surface: new THREE.Color(world.theme.bgSurface),
    accent: new THREE.Color(world.theme.accent),
    polarity: world.polarity === 'light' ? 1 : 0,
    mood: world.shaderMoodIndex,
    pulse: 0,
    paused: paused || reducedMotion,
  });

  useEffect(() => {
    targetRef.current.bg.set(world.theme.bgCanvas);
    targetRef.current.surface.set(world.theme.bgSurface);
    targetRef.current.accent.set(world.theme.accent);
    targetRef.current.polarity = world.polarity === 'light' ? 1 : 0;
    targetRef.current.mood = world.shaderMoodIndex;
    targetRef.current.pulse = 1;
  }, [world]);

  useEffect(() => {
    targetRef.current.paused = paused || reducedMotion;
  }, [paused, reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || 640);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.Camera();

    const uniforms = {
      uTime: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(
          container.clientWidth || window.innerWidth,
          container.clientHeight || 640
        ),
      },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorBg: { value: targetRef.current.bg.clone() },
      uColorSurface: { value: targetRef.current.surface.clone() },
      uColorAccent: { value: targetRef.current.accent.clone() },
      uPolarity: { value: targetRef.current.polarity },
      uMood: { value: targetRef.current.mood },
      uPulse: { value: 0 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });
    const quadMesh = new THREE.Mesh(quadGeo, quadMat);
    bgScene.add(quadMesh);

    const particleScene = new THREE.Scene();
    const particleCamera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || 1280) / Math.max(container.clientHeight || 640, 1),
      0.1,
      50
    );
    particleCamera.position.z = 6;

    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (seeded(i * 3 + 1) - 0.5) * 12;
      positions[i * 3 + 1] = (seeded(i * 3 + 2) - 0.5) * 7;
      positions[i * 3 + 2] = (seeded(i * 3 + 3) - 0.5) * 4;
      speeds[i] = 0.12 + seeded(i * 7 + 5) * 0.25;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: targetRef.current.accent.clone(),
      size: 0.045,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    particleScene.add(points);

    renderer.autoClear = false;

    const mouseTarget = new THREE.Vector2(0.5, 0.5);
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseTarget.set(
        THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1),
        THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1)
      );
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      particleCamera.aspect = w / h;
      particleCamera.updateProjectionMatrix();
      if (targetRef.current.paused) {
        renderOnce();
      }
    });
    resizeObserver.observe(container);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const clock = new THREE.Clock();
    let elapsed = 0;

    const renderOnce = () => {
      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(particleScene, particleCamera);
    };

    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = targetRef.current;

      // Always allow smooth color/theme updates even when ambient drift is paused
      const damp = 1 - Math.exp(-5.5 * dt);
      uniforms.uColorBg.value.lerp(t.bg, damp);
      uniforms.uColorSurface.value.lerp(t.surface, damp);
      uniforms.uColorAccent.value.lerp(t.accent, damp);
      uniforms.uPolarity.value = THREE.MathUtils.lerp(uniforms.uPolarity.value, t.polarity, damp);
      uniforms.uMood.value = t.mood;
      pMat.color.lerp(t.accent, damp);
      pMat.opacity = THREE.MathUtils.lerp(pMat.opacity, t.polarity > 0.5 ? 0.24 : 0.36, damp);

      if (t.pulse > 0.001) {
        t.pulse = Math.max(0, t.pulse - dt * 1.4);
      }
      uniforms.uPulse.value = t.pulse;

      if (!inView || document.hidden) return;

      if (!t.paused) {
        elapsed += dt;
        uniforms.uTime.value = elapsed;
        uniforms.uMouse.value.lerp(mouseTarget, 1 - Math.exp(-4 * dt));

        const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let y = posAttr.getY(i) + speeds[i] * dt;
          if (y > 3.6) y = -3.6;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;

        particleCamera.position.x = THREE.MathUtils.lerp(
          particleCamera.position.x,
          (mouseTarget.x - 0.5) * 0.45,
          1 - Math.exp(-3 * dt)
        );
        particleCamera.position.y = THREE.MathUtils.lerp(
          particleCamera.position.y,
          (mouseTarget.y - 0.5) * 0.3,
          1 - Math.exp(-3 * dt)
        );
        particleCamera.lookAt(0, 0, 0);
      }

      renderOnce();
    };

    renderOnce();
    renderer.setAnimationLoop(frame);

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      io.disconnect();
      quadGeo.dispose();
      quadMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    />
  );
}
