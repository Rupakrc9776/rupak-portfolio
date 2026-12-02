import { useEffect, useLayoutEffect, useMemo, useRef, useCallback, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { motion, useReducedMotion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

// CSS injection for crisp grid + socials
const gridCSS = `
.light .hero-grid{
background-image:
linear-gradient(rgba(0,0,0,.08) 1px,transparent 1px),
linear-gradient(90deg,rgba(0,0,0,.08) 1px,transparent 1px),
radial-gradient(ellipse at 50% 120%,rgba(0,0,0,.02),transparent 60%);
}

.dark .hero-grid{
background-image:
linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),
linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px),
radial-gradient(ellipse at 50% 120%,rgba(255,255,255,.035),transparent 60%);
}
.hero-social a { transition: transform .2s ease, color .2s ease; }
.hero-social a:hover{
  transform:translateY(-2px);
}

.hero-social a[aria-label="LinkedIn"]:hover{
  color:#0a66c2;
}

.dark .hero-social a:hover{
  color:#fff;
}

.dark .hero-social a[aria-label="LinkedIn"]:hover{
  color:#60a5fa;
}

.light .hero-social a:hover{
  color:#111827;
}

.light .hero-social a[aria-label="LinkedIn"]:hover{
  color:#0a66c2;
}

.hero-social a:focus-visible,
.hero-cta:focus-visible{
  outline:2px solid #22d3ee;
  outline-offset:4px;
}
.hero-cta-primary{
  position:relative;
  isolation:isolate;
  overflow:hidden;
}
.hero-cta-primary::before{
  content:"";
  position:absolute;
  inset:-20% auto -20% -45%;
  z-index:-1;
  width:30%;
  transform:skewX(-20deg);
  background:rgba(255,255,255,.2);
  transition:transform .65s cubic-bezier(.22,1,.36,1);
}
.hero-cta-primary:hover::before{
  transform:translateX(500%) skewX(-20deg);
}
.hero-scroll-dot{
  box-shadow:0 0 9px rgba(34,211,238,.55);
  animation:hero-scroll 1.8s cubic-bezier(.45,0,.55,1) infinite;
}
@keyframes hero-scroll{
  0%,100%{transform:translateY(0);opacity:1}
  50%{transform:translateY(5px);opacity:.6}
}
@media (prefers-reduced-motion: reduce){
  .hero-scroll-dot{animation:none}
  .hero-cta-primary::before{transition:none}
}
@media (max-height:600px){
  #hero .hero-content{align-items:flex-start}
  #hero .hero-content-inner{padding-top:98px}
  #hero .hero-eyebrow{margin-bottom:4px}
  #hero .hero-title{font-size:clamp(3.75rem,9vw,4.5rem);line-height:1}
  #hero .hero-professional{margin-top:8px;font-size:clamp(1rem,2.4vw,1.25rem);line-height:1.35}
  #hero .hero-tagline{margin-top:6px;font-size:14px;line-height:1.3}
  #hero .hero-actions{margin-top:16px}
  #hero .hero-social{margin-top:16px}
}
`;

const heroContentVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.1,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const heroSocialVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as const,
      delayChildren: 0.04,
      staggerChildren: 0.08,
    },
  },
};

const heroSocialItemVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

// Optimized Neon gradient glow shader
class NeonGlowMaterial extends THREE.ShaderMaterial {
  constructor() {
    super({
      uniforms: {
        uTime: { value: 0 },
        uHue: { value: 0.66 },
        uAlpha: { value: 1.0 },
        uFresnelPow: { value: 3.2 },
        uGlow: { value: 1.85 },
        uHueShiftSpeed: { value: 0.02 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        uniform float uTime, uHue, uAlpha, uFresnelPow, uGlow, uHueShiftSpeed;

        vec3 hsl2rgb(vec3 hsl) {
          vec3 rgb = clamp(abs(mod(hsl.x*6.0 + vec3(0,4,2), 6.0)-3.0)-1.0, 0.0, 1.0);
          return hsl.z + hsl.y*(rgb-0.5)*(1.0-abs(2.0*hsl.z-1.0));
        }

        void main() {
          float t = uTime;
          float hue = mod(uHue + uHueShiftSpeed * t, 1.0);
          float fres = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), uFresnelPow);

          // Simplified color calculation without noise
          float sat = 0.9;
          float lig = 0.55 + 0.12 * sin(t * 0.8);

          vec3 base = hsl2rgb(vec3(hue, sat, lig));
          vec3 color = base + uGlow * fres * vec3(1.0, 0.95, 1.2);

          gl_FragColor = vec4(color, uAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    });
  }
}
extend({ NeonGlowMaterial });

function NeonMat({ hue = 0.65, hueSpeed = 0.02, fresnel = 3.2, glow = 1.85, alpha = 1 }) {
  const materialRef = useRef<NeonGlowMaterial | THREE.MeshStandardMaterial | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [isLight, setIsLight] = useState(
    document.documentElement.classList.contains("light")
  )

  useEffect(() => {
    const updateTheme = () => {
      setIsLight(document.documentElement.classList.contains("light"))
    }

    updateTheme()

    const observer = new MutationObserver(updateTheme)

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => observer.disconnect()
  }, [])
  // Create material only once
  useEffect(() => {
    try {
      materialRef.current = new NeonGlowMaterial();
    } catch (error) {
      console.warn('NeonGlowMaterial failed, using fallback:', error);
      setUseFallback(true);
      materialRef.current = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(
          hue,
          0.8,
          isLight ? 0.42 : 0.60
        ),

        emissive: new THREE.Color().setHSL(
          hue,
          0.5,
          isLight ? 0.08 : 0.20
        ),
        transparent: true,
        opacity: alpha,
      });
    }
  }, [hue, alpha, isLight]);

  useFrame((state) => {
    if (!materialRef.current) return;

    const t = state.clock.getElapsedTime();
    if (!useFallback && materialRef.current instanceof NeonGlowMaterial) {
      materialRef.current.uniforms.uTime.value = t;
      materialRef.current.uniforms.uHue.value = hue;
      materialRef.current.uniforms.uHueShiftSpeed.value = hueSpeed;
      materialRef.current.uniforms.uFresnelPow.value = fresnel;
      materialRef.current.uniforms.uGlow.value = isLight ? glow * 0.85 : glow;
      materialRef.current.uniforms.uAlpha.value = isLight ? 0.95 : alpha;
    } else if (useFallback && materialRef.current instanceof THREE.MeshStandardMaterial) {
      const animatedHue = (hue + hueSpeed * t) % 1;
      materialRef.current.color.setHSL(
        animatedHue,
        0.8,
        isLight ? 0.42 : 0.60
      )

      materialRef.current.emissive.setHSL(
        animatedHue,
        0.5,
        isLight ? 0.08 : 0.20
      )
    }
  });

  useEffect(() => {
    return () => {
      if (materialRef.current) {
        materialRef.current.dispose();
      }
    };
  }, []);

  return materialRef.current ? <primitive object={materialRef.current} /> : null;
}

// Utility
function randDir() {
  const a = Math.random() * Math.PI * 2;
  return new THREE.Vector2(Math.cos(a), Math.sin(a));
}

// Optimized wrap-around motion
function useWrapMotionWithInertia(ref: React.MutableRefObject<THREE.Object3D | null>, opts?: {
  z?: number;
  speedMin?: number;
  speedMax?: number;
  rotSpeedMin?: number;
  rotSpeedMax?: number;
  scale?: number;
  externalDirRef?: React.MutableRefObject<THREE.Vector2>;
  motionZone?: { x: [number, number]; y: [number, number] };
}) {
  const {
    z = -1.5,
    speedMin = 0.012,
    speedMax = 0.035,
    rotSpeedMin = 0.1,
    rotSpeedMax = 0.22,
    scale = 1,
    externalDirRef,
    motionZone,
  } = opts || {};

  const dir = useRef(randDir());
  const speed = useRef(THREE.MathUtils.lerp(speedMin, speedMax, Math.random()));
  const rot = useRef({
    x: THREE.MathUtils.lerp(rotSpeedMin, rotSpeedMax, Math.random()) * (Math.random() < 0.5 ? -1 : 1),
    y: THREE.MathUtils.lerp(rotSpeedMin, rotSpeedMax, Math.random()) * (Math.random() < 0.5 ? -1 : 1),
  });
  const driftTimer = useRef(0);
  const bounds = useRef({
    viewportWidth: 0,
    viewportHeight: 0,
    halfW: 0,
    halfH: 0,
    minX: 0,
    maxX: 0,
    minY: 0,
    maxY: 0,
  });

  useFrame((state, delta) => {
    if (!ref.current) return;

    const { width, height } = state.viewport;
    if (bounds.current.viewportWidth !== width || bounds.current.viewportHeight !== height) {
      let depthScale = 1;
      if ((state.camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
        const camZ = state.camera.position.z;
        const distAt0 = Math.abs(camZ - 0);
        const distAtZ = Math.abs(camZ - z);
        depthScale = distAtZ / distAt0;
      }
      bounds.current.halfW = (width * depthScale) / 2 + 0.7;
      bounds.current.halfH = (height * depthScale) / 2 + 0.7;
      bounds.current.viewportWidth = width;
      bounds.current.viewportHeight = height;
      bounds.current.minX = bounds.current.halfW * (motionZone?.x[0] ?? -1);
      bounds.current.maxX = bounds.current.halfW * (motionZone?.x[1] ?? 1);
      bounds.current.minY = bounds.current.halfH * (motionZone?.y[0] ?? -1);
      bounds.current.maxY = bounds.current.halfH * (motionZone?.y[1] ?? 1);
      ref.current.position.x = THREE.MathUtils.clamp(
        ref.current.position.x,
        bounds.current.minX,
        bounds.current.maxX
      );
      ref.current.position.y = THREE.MathUtils.clamp(
        ref.current.position.y,
        bounds.current.minY,
        bounds.current.maxY
      );
    }

    // External direction from drag release
    if (externalDirRef?.current && externalDirRef.current.lengthSq() > 0.0001) {
      dir.current.copy(externalDirRef.current).normalize();
      externalDirRef.current.multiplyScalar(0.96);
      if (externalDirRef.current.length() < 0.02) externalDirRef.current.set(0, 0);
    }

    driftTimer.current += delta;
    if (driftTimer.current > 2.4 + Math.random() * 1.8) {
      driftTimer.current = 0;
      dir.current.add(randDir().multiplyScalar(0.2)).normalize();
      speed.current = THREE.MathUtils.clamp(
        speed.current + (Math.random() - 0.5) * 0.01,
        speedMin,
        speedMax
      );
    }

    ref.current.position.x += dir.current.x * speed.current;
    ref.current.position.y += dir.current.y * speed.current;

    ref.current.rotation.x += rot.current.x * delta;
    ref.current.rotation.y += rot.current.y * delta;

    const { minX, maxX, minY, maxY } = bounds.current;
    if (ref.current.position.x > maxX) ref.current.position.x = minX;
    else if (ref.current.position.x < minX) ref.current.position.x = maxX;
    if (ref.current.position.y > maxY) ref.current.position.y = minY;
    else if (ref.current.position.y < minY) ref.current.position.y = maxY;

    ref.current.position.z = z;
    ref.current.scale.setScalar(state.size.width < 640 ? scale * 0.8 : scale);
  });
}

// Optimized raycast drag controller with throttling
function useDragControl() {
  const { camera, gl, scene } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const dragging = useRef<THREE.Object3D | null>(null);
  const lastPos = useRef(new THREE.Vector3());
  const deltaDir = useRef(new THREE.Vector2(0, 0));
  const draggableObjects = useRef<THREE.Object3D[]>([]);

  // Cache draggable objects
  useEffect(() => {
    const collectDraggable = () => {
      draggableObjects.current = [];
      scene.traverse((obj) => {
        if (obj.userData.draggable) {
          draggableObjects.current.push(obj);
        }
      });
    };
    collectDraggable();
    const interval = setInterval(collectDraggable, 1000);
    return () => clearInterval(interval);
  }, [scene]);

  const planeZ = -1.5;

  const toWorldOnPlane = useCallback((clientX: number, clientY: number) => {
    const rect = gl.domElement.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1;
    const ndc = new THREE.Vector3(x, y, 0.5);
    ndc.unproject(camera);
    const dir = ndc.sub(camera.position).normalize();
    const t = (planeZ - camera.position.z) / dir.z;
    return camera.position.clone().add(dir.multiplyScalar(t));
  }, [camera, gl, planeZ]);

  const onPointerDown = useCallback((e: PointerEvent) => {
    const p = toWorldOnPlane(e.clientX, e.clientY);
    const mouseVec = new THREE.Vector2(
      ((e.clientX - gl.domElement.getBoundingClientRect().left) / gl.domElement.clientWidth) * 2 - 1,
      -((e.clientY - gl.domElement.getBoundingClientRect().top) / gl.domElement.clientHeight) * 2 + 1
    );
    raycaster.setFromCamera(mouseVec, camera);

    // Only raycast against cached draggable objects
    const intersects = raycaster.intersectObjects(draggableObjects.current, false);
    if (intersects.length > 0) {
      const target = intersects[0].object.userData.draggableRoot || intersects[0].object;
      dragging.current = target;
      lastPos.current.copy(p);
      deltaDir.current.set(0, 0);
      gl.domElement.style.cursor = "grabbing";
    }
  }, [camera, gl, raycaster, toWorldOnPlane]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!dragging.current) return;
    const p = toWorldOnPlane(e.clientX, e.clientY);
    const dx = p.x - lastPos.current.x;
    const dy = p.y - lastPos.current.y;
    if ('position' in dragging.current) {
      dragging.current.position.x += dx;
      dragging.current.position.y += dy;
    }
    deltaDir.current.lerp(new THREE.Vector2(dx, dy), 0.6);
    lastPos.current.copy(p);
  }, [toWorldOnPlane]);

  const onPointerUp = useCallback(() => {
    if (dragging.current) {
      gl.domElement.style.cursor = "default";
    }
    dragging.current = null;
  }, [gl]);

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
    };
  }, [gl, onPointerDown, onPointerMove, onPointerUp]);

  return { deltaDir };
}

// Optimized shapes with lower polygon count
function DraggableSphere({ hueDeg = 210, z = -1.5 }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const externalDirRef = useRef(new THREE.Vector2(0, 0));
  const { deltaDir } = useDragControl();

  useFrame(() => {
    if (deltaDir.current && (Math.abs(deltaDir.current.x) + Math.abs(deltaDir.current.y) > 0.0001)) {
      externalDirRef.current.copy(deltaDir.current);
    }
  });

  useWrapMotionWithInertia(meshRef, {
    z,
    scale: 1.2,
    speedMin: 0.012,
    speedMax: 0.03,
    externalDirRef,
    motionZone: { x: [-0.92, -0.65], y: [0.2, 0.55] },
  });

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.userData.draggable = true;
      meshRef.current.userData.draggableRoot = meshRef.current;
    }
  }, []);

  return (
    <mesh ref={meshRef} position={[-2.0, 0.5, z]}
      renderOrder={2}>
      {/* Reduced from 64x64 to 32x32 - significant performance gain */}
      <sphereGeometry args={[1.0, 32, 32]} />
      <NeonMat
        hue={(hueDeg % 360) / 360}
        hueSpeed={0.02}
        fresnel={3.3}
        glow={1.6}
        alpha={1}
      />
    </mesh>
  );
}

function DraggableCube({ hueDeg = 325, z = -1.5 }) {
  const groupRef = useRef<THREE.Group>(null);
  const externalDirRef = useRef(new THREE.Vector2(0, 0));
  const { deltaDir } = useDragControl();

  useFrame(() => {
    if (deltaDir.current && (Math.abs(deltaDir.current.x) + Math.abs(deltaDir.current.y) > 0.0001)) {
      externalDirRef.current.copy(deltaDir.current);
    }
  });

  useWrapMotionWithInertia(groupRef, {
    z,
    scale: 1.2,
    speedMin: 0.012,
    speedMax: 0.03,
    externalDirRef,
    motionZone: { x: [0.65, 0.92], y: [0.2, 0.55] },
  });

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.userData.draggable = true;
      groupRef.current.userData.draggableRoot = groupRef.current;
    }
  }, []);

  return (
    <group ref={groupRef} position={[2.0, -0.5, z]} renderOrder={2}>
      {/* Reduced smoothness from 10 to 6 */}
      <RoundedBox args={[1.4, 1.4, 1.4]} radius={0.2} smoothness={6}>
        <NeonMat hue={(hueDeg % 360) / 360} hueSpeed={0.02} fresnel={3.5} glow={1.7} />
      </RoundedBox>
    </group>
  );
}

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const [isLight, setIsLight] = useState(
    document.documentElement.classList.contains("light")
  );

  useEffect(() => {
    const updateTheme = () => {
      setIsLight(document.documentElement.classList.contains("light"));
    };

    updateTheme();

    const observer = new MutationObserver(updateTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);
  const rootRef = useRef<HTMLDivElement>(null);
  const warpRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cssRef = useRef<HTMLStyleElement | null>(null);
  const mm = useMemo(() => gsap.matchMedia(), []);

  // Inject CSS once
  useEffect(() => {
    if (!cssRef.current) {
      const tag = document.createElement("style");
      tag.innerHTML = gridCSS;
      document.head.appendChild(tag);
      cssRef.current = tag;
    }
    return () => {
      if (cssRef.current) {
        cssRef.current.remove();
        cssRef.current = null;
      }
    };
  }, []);

  // Optimized grid animation with reduced frequency
  useLayoutEffect(() => {
    if (!rootRef.current || !gridRef.current) return;
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!reduce) {
        // Slower, less frequent animation
        gsap.to(gridRef.current, {
          backgroundPosition: "40px 40px, 40px 40px, 0% 0%",
          duration: 25, // Increased from 18
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
      }

      if (warpRef.current) {
        const warp = warpRef.current;
        gsap.set(warp, { transformPerspective: 900, transformOrigin: "50% 30%" });
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top+=45%",
          scrub: 1, // Added scrub smoothing
          onUpdate: (self) => {
            const p = self.progress;
            const rotateX = gsap.utils.mapRange(0, 1, 0, 7.5)(p);
            const skewY = gsap.utils.mapRange(0, 1, 0, -2.5)(p);
            const scale = gsap.utils.mapRange(0, 1, 1, 1.035)(p);
            gsap.set(warp, { rotateX, skewY, scale }); // Changed to gsap.set for instant updates
          },
        });
      }
    }, rootRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [mm]);

  // Content entrance
  useEffect(() => {
    if (!rootRef.current) return;
    const el = rootRef.current.querySelector(".hero-content");
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { clearProps: "opacity,transform" });
      return;
    }
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(el, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, delay: 0.12 });
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="hero"
      aria-label="Hero Section"
      className={`relative min-h-[100svh] w-full overflow-hidden transition-colors duration-500 ${isLight
        ? "bg-[#f8fafc] text-black"
        : "bg-[#050816] text-white"
        }`}
    >
      {/* Grid + runway */}
      <div ref={warpRef} className="absolute inset-0 will-change-transform">
        <div ref={gridRef} className="hero-grid absolute inset-0 pointer-events-none" />
      </div>

      {/* 3D scene with optimized settings */}
      <div className="absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 5.5], fov: 56 }}
          dpr={Math.min(window.devicePixelRatio, 2)} // Cap DPR at 2
          frameloop={shouldReduceMotion ? "demand" : "always"}
          gl={{
            outputColorSpace: THREE.SRGBColorSpace,
            toneMapping: THREE.ACESFilmicToneMapping,
            antialias: window.devicePixelRatio <= 2, // Disable AA on high DPI
            alpha: true,
            powerPreference: "high-performance",
            stencil: false,
            depth: true,
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight
            position={[5, 5, 5]}
            intensity={0.9}
            color="#ffffff"
          />
          <directionalLight
            position={[-5, -5, 2]}
            intensity={0.45}
            color="#4fc3f7"
          />

          <DraggableSphere hueDeg={210} z={-1.5} />
          <DraggableCube hueDeg={325} z={-1.5} />

          {/* Optimized Bloom settings */}
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={isLight ? 0.7 : 0.85}
              luminanceThreshold={isLight ? 0.45 : 0.2}
              radius={isLight ? 0.35 : 0.55}
              mipmapBlur
            />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Foreground content */}
      <div className="relative hero-content z-10 flex min-h-[100svh] items-center justify-center px-6">
        <motion.div
          className="hero-content-inner w-full text-center max-w-6xl mx-auto"
          variants={heroContentVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          animate="visible"
        >
          <motion.p
            className="hero-eyebrow mb-4 text-xs font-bold uppercase tracking-[0.24em] text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text sm:text-sm"
            variants={heroItemVariants}
          >
            HELLO, I'M
          </motion.p>
          <motion.h1
            variants={heroItemVariants}
            className={`hero-title text-5xl leading-[1.04] sm:text-6xl md:text-8xl lg:text-9xl font-extrabold tracking-[-0.035em] transition-colors ${isLight ? "text-gray-900" : "text-white"
              }`}
            style={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontKerning: "normal" }}
          >
            Rupak{" "}
            <span
              className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent"
              style={{ WebkitTextFillColor: "transparent" }}
            >
              Chatterjee
            </span>
          </motion.h1>
          <motion.p
            className={`hero-professional mx-auto mt-6 max-w-5xl text-balance text-lg leading-relaxed tracking-[0.005em] sm:text-xl md:text-2xl lg:text-3xl font-medium transition-colors ${isLight ? "text-gray-700" : "text-gray-300"
              }`}
            variants={heroItemVariants}
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Electrical Engineering Student,{" "}
            <span className="bg-gradient-to-r from-cyan-700 to-purple-700 bg-clip-text font-semibold text-transparent dark:from-cyan-300 dark:to-purple-300">
              Developer &amp; Tech Enthusiast
            </span>
          </motion.p>
          <motion.p
            variants={heroItemVariants}
            className={`hero-tagline mx-auto mt-3 max-w-3xl text-sm leading-relaxed tracking-[0.015em] sm:text-base md:text-lg ${isLight ? "text-slate-600" : "text-slate-400"}`}
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Exploring technology through engineering, code and creativity.
          </motion.p>

          <motion.div variants={heroItemVariants} className="hero-actions mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="#contact" className="hero-cta hero-cta-primary px-8 py-3 rounded-full bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:-translate-y-0.5 hover:scale-105 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 ease-out">
              Contact Me
            </a>
            <a href="/Resume.pdf" target="_blank" rel="noreferrer" className={`hero-cta px-8 py-3 rounded-full backdrop-blur-md transition-all duration-300 ease-out ${isLight
            ? "border border-gray-300 bg-white/40 text-gray-900 hover:border-cyan-500/50 hover:bg-white/70"
            : "border border-white/20 bg-white/[0.03] text-white hover:border-cyan-300/40 hover:bg-white/10"
            }`}>
            Resume ↗
            </a>
          </motion.div>

          <motion.div
            variants={heroSocialVariants}
            className={`hero-social mt-7 flex items-center justify-center gap-6 text-2xl transition-colors ${isLight
            ? "text-gray-700"
            : "text-gray-400"
            }`}
          >
            <motion.a variants={heroSocialItemVariants} className="rounded-full focus-visible:outline-none transition-all duration-300 hover:-translate-y-0.5 hover:scale-110" href="https://github.com/Rupakrc9776" target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
              <FaGithub />
            </motion.a>
            <motion.a variants={heroSocialItemVariants} className="rounded-full focus-visible:outline-none transition-all duration-300 hover:-translate-y-0.5 hover:scale-110" href="https://www.linkedin.com/in/rupak-chatterjee-293bba2a6/" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
              <FaLinkedin />
            </motion.a>
            <motion.a variants={heroSocialItemVariants} className="rounded-full focus-visible:outline-none transition-all duration-300 hover:-translate-y-0.5 hover:scale-110" href="https://x.com/RupakRC97" target="_blank" rel="noreferrer" aria-label="Twitter" title="Twitter">
              <FaTwitter />
            </motion.a>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
        <div className={`w-6 h-10 rounded-full border-2 flex items-start justify-center p-1 ${isLight
          ? "border-gray-400"
          : "border-white/30"
          }`}>
          <div className="hero-scroll-dot w-2 h-2 rounded-full bg-cyan-400" />
        </div>
        <span className={`text-xs ${isLight ? "text-gray-600" : "text-gray-400"
          }`}>Scroll</span>
      </div>
    </section>
  );
}
