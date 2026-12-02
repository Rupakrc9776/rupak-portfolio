import myPhoto from "../assets/myphoto.png";
import gfglogo from "../assets/gfglogo.svg";
"use client";

import { useMemo, useState, memo, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";

import type { Variants } from "framer-motion";
import type { ReactNode } from "react";
import {
  SiReact,
  SiJavascript,
  SiTypescript,
  SiNodedotjs,
  SiPython,
  SiTailwindcss,
  SiGit,
} from "react-icons/si";
import { FaCodeBranch, FaGithub, FaJava, FaStar } from "react-icons/fa";

/* -------------------------
   Utilities / Motion
   ------------------------- */
const hexA = (hex: string, a: number): string => {
  const v = hex.replace("#", "");
  const b = parseInt(v.length === 3 ? v.split("").map((c) => c + c).join("") : v, 16);
  return `rgba(${(b >> 16) & 255}, ${(b >> 8) & 255}, ${b & 255}, ${a})`;
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38 } },
};

const fadeUpDelayed = (d = 0.05): Variants => ({
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, delay: d } },
});

const listContainer: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const listItem: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.995 },
  show: { opacity: 1, y: 0, scale: 1 },
};

const barGrow = (w: string, d = 0): Variants => ({
  hidden: { width: 0 },
  show: { width: w, transition: { duration: 0.85, ease: "easeOut", delay: d } },
});

/* Reusable classes */
const cardBase =
  "rounded-2xl border border-gray-300 dark:border-white/20 bg-white/80 dark:bg-white/10 backdrop-blur-xl max-w-full overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(255,255,255,0.06)]";
const tinyMuted =
  "text-xs text-gray-600 dark:text-neutral-300";
const sectionP = "px-3 sm:px-4 md:px-6 py-8 sm:py-10 md:py-12";

/* -------------------------
   Main Export
   ------------------------- */
export default function AboutHeroFull() {
  const accents = useMemo(() => ["#22d3ee", "#a78bfa", "#34d399"], []);
  const [activeTab, setActiveTab] = useState<"education" | "achievements">("education");

  const [isLight, setIsLight] = useState(false);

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

  return (
    <section
      className="relative w-full max-w-full overflow-x-hidden text-gray-900 dark:text-white"
      style={{ minHeight: "100svh" }}
      aria-labelledby="about-title"
    >
      <BackgroundBeams accents={accents} />

      <div className={`relative z-10 mx-auto w-full max-w-full lg:max-w-[1320px] ${sectionP}`}>
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:gap-6 lg:grid-cols-[minmax(0,0.56fr)_minmax(0,0.44fr)]">
          {/* LEFT */}
          <div className="space-y-4 sm:space-y-5">
            <AnimatedProfile accents={accents} />

            <motion.div
              variants={fadeUpDelayed(0.05)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className={cardBase}
              style={{
                background: isLight
                  ? "rgba(255,255,255,.92)"
                  : "rgba(255,255,255,.08)",

                border: isLight
                  ? "1px solid rgba(203,213,225,.8)"
                  : "1px solid rgba(255,255,255,.15)",

                boxShadow: isLight
                  ? "0 12px 36px rgba(15,23,42,.10)"
                  : "0 12px 36px rgba(0,0,0,.35)",
              }}
            >
              <Tabs active={activeTab} onChange={setActiveTab} accents={accents} isLight={isLight} />
              <div className="p-4 sm:p-5 md:p-6">
                <AnimatePresence mode="wait">
                  {activeTab === "education" ? (
                    <EducationTimeline
                      key="education"
                      accents={accents}
                      isLight={isLight}
                    />
                  ) : (
                    <AchievementsGrid key="achievements" isLight={isLight} />
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* RIGHT */}
          <div className="space-y-4 sm:space-y-5">
            <div className="w-full max-w-full lg:max-w-[760px] mx-auto">
              <GeekforgeeksStats accents={accents} isLight={isLight} />
            </div>
            <div className="w-full max-w-full lg:max-w-[760px] mx-auto">
              <LiveGithubStats accents={accents} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------
   Animated Profile (with rotating icons + 3D tilt)
   ------------------------- */
const AnimatedProfile = memo(function AnimatedProfile({ accents }: { accents: string[] }) {
  const techIcons = [
    { Icon: SiReact, color: "#61DAFB" },
    { Icon: SiJavascript, color: "#F7DF1E" },
    { Icon: SiTypescript, color: "#3178C6" },
    { Icon: SiNodedotjs, color: "#339933" },
    { Icon: SiPython, color: "#3776AB" },
    { Icon: SiTailwindcss, color: "#06B6D4" },
    { Icon: FaJava, color: "#47A248" },
    { Icon: SiGit, color: "#F05032" },
  ];

  // responsive radius to avoid clipping on small screens
  const [radius, setRadius] = useState<number>(180);
  useEffect(() => {
    const compute = (): void => {
      const w = typeof window !== "undefined" ? window.innerWidth : 1024;
      const r = Math.round(Math.max(110, Math.min(150, w * 0.12)));
      setRadius(r);
    };
    compute();

    const onResize = (): void => {
      if (typeof window === "undefined") return;
      if ("requestAnimationFrame" in window) {
        window.requestAnimationFrame(compute);
      } else {
        compute();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("resize", onResize);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", onResize);
      }
    };
  }, []);

  const containerSize = radius * 2 + 80;

  // --- 3D tilt motion values
  const mvX = useMotionValue(0); // rotateY
  const mvY = useMotionValue(0); // rotateX
  // convert to degrees strings (framer accepts numbers too)
  const rotateY = useTransform(mvX, (v) => v);
  const rotateX = useTransform(mvY, (v) => v);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // mouse move handler to update mvX/mvY
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRotateY = 12; // degrees
    const maxRotateX = 8; // degrees

    const dx = (e.clientX - cx) / (rect.width / 2); // -1 .. 1
    const dy = (e.clientY - cy) / (rect.height / 2); // -1 .. 1

    // invert Y so moving up tilts towards user
    const targetY = Math.max(Math.min(dx * maxRotateY, maxRotateY), -maxRotateY);
    const targetX = Math.max(Math.min(-dy * maxRotateX, maxRotateX), -maxRotateX);

    mvX.set(targetY);
    mvY.set(targetX);
  };

  const handlePointerLeave = () => {
    // reset to 0
    mvX.set(0);
    mvY.set(0);
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className="relative flex items-center justify-center py-12 sm:py-16 md:py-20"
    >
      <div
        ref={wrapperRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative z-20"
        style={{
          paddingTop: 24,
          paddingBottom: 24,
          overflow: "visible",
          perspective: 1000, // important for 3D
          WebkitPerspective: 1000,
        }}
      >
        {/* 3D card wrapper */}
        <motion.div
          className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48"
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            transformStyle: "preserve-3d",
            WebkitTransformStyle: "preserve-3d",
            rotateX, // motion value
            rotateY, // motion value
            // keep a tiny 3d feel when device has no pointer by default
          }}
        >
          {/* Outer gradient ring (back-most layer, small translateZ) */}
          <div
            className="absolute inset-0 rounded-full p-[3px] will-change-transform"
            style={{
              background: `linear-gradient(135deg, ${accents[0]}, ${accents[1]})`,
              transform: "translateZ(8px)",
            }}
            aria-hidden
          >
            {/* Avatar image (pops more via translateZ) */}
            <div
              className="w-full h-full rounded-full overflow-hidden bg-center bg-cover"
              style={{
                backgroundImage: `url(${myPhoto})`, // using next/image src for better optimization
                transform: "translateZ(28px) scale(1.02)",
              }}
            />
          </div>

          {/* Pulsing ring (in front, small translateZ) */}
          <motion.div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              border: `2px solid ${accents[0]}`,
              opacity: 0.45,
              transform: "translateZ(46px)",
            }}
            animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.0, 0.45] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* subtle highlight layer */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "9999px",
              boxShadow: "0 30px 60px rgba(0,0,0,0.35), inset 0 6px 16px rgba(255,255,255,0.03)",
              transform: "translateZ(6px)",
              pointerEvents: "none",
            }}
          />
        </motion.div>
      </div>

      {/* Circular path for icons (rotating) */}
      <motion.svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        width={containerSize}
        height={containerSize}
        style={{ zIndex: 10, transformStyle: "preserve-3d" }}
      >
        <motion.circle
          cx={containerSize / 2}
          cy={containerSize / 2}
          r={radius}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.2 }}
        />
      </motion.svg>

      {/* rotating icons ring — each icon has its own translateZ for depth */}
      <motion.div
        className="absolute top-1/2 left-1/2"
        style={{
          width: containerSize,
          height: containerSize,
          marginLeft: -containerSize / 2,
          marginTop: -containerSize / 2,
          pointerEvents: "none",
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
        }}
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
      >
        {techIcons.map(({ Icon, color }, i) => {
          const angle = (i / techIcons.length) * 360;
          // set depth per icon (front icons pop more)
          const depth = 18 + (i % 3) * 8; // varied depth: 18,26,34
          const size = 48;
          const half = size / 2;
          return (
            <div
              key={i}
              className="absolute"
              style={{
                top: "50%",
                left: "50%",
                transform: `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg) translateZ(${depth}px)`,
                width: size,
                height: size,
                marginLeft: -half,
                marginTop: -half,
                pointerEvents: "auto",
                willChange: "transform",
              }}
            >
              <motion.div
                className="w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm border border-gray-300 dark:border-white/20 shadow-lg"
                style={{
                  background: `${color}22`,
                  transformStyle: "preserve-3d",
                  WebkitTransformStyle: "preserve-3d",
                }}
                whileHover={{ scale: 1.18, z: 60 }}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.12 + i * 0.03, duration: 0.28 }}
              >
                <Icon size={20} color={color} />
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* caption */}
      <motion.div
        className="absolute -bottom-16 sm:-bottom-20 left-1/2 -translate-x-1/2 text-center w-full px-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        <p className="text-sm sm:text-base md:text-lg text-gray-700 dark:text-neutral-100/90 max-w-2xl mx-auto">

        </p>
      </motion.div>
    </motion.div>
  );
});

/* -------------------------
   Background beams
   ------------------------- */
const BackgroundBeams = memo(function BackgroundBeams({ accents }: { accents: string[] }) {
  const [isLight, setIsLight] = useState(false);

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

  return (
    <div className="absolute inset-0 -z-20 overflow-x-hidden">
      <div
        className="absolute inset-0 max-w-full"
        style={{
          background: isLight
            ? `radial-gradient(60vw 60vw at 50% 35%, ${hexA(accents[0], 0.08)}, transparent 60%),
     radial-gradient(40vw 40vw at 85% 80%, ${hexA(accents[1], 0.06)}, transparent 65%),
     linear-gradient(180deg,#ffffff,#f3f4f6)`
            : `radial-gradient(60vw 60vw at 50% 35%, ${hexA(accents[0], 0.12)}, transparent 60%),
     radial-gradient(40vw 40vw at 85% 80%, ${hexA(accents[1], 0.10)}, transparent 65%),
     linear-gradient(180deg,#0d0e1a,#161728)`,
        }}
      />
      <div
        className="absolute inset-0 max-w-full"
        style={{
          opacity: isLight ? 0.03 : 0.08,
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.15) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(60vw 60vw at 50% 45%, black, transparent 70%)",
          WebkitMaskImage: "radial-gradient(60vw 60vw at 50% 45%, black, transparent 70%)",
        }}
      />
      <motion.div
        className="absolute -left-[20%] top-[10%] h-[160vh] w-[60vw] bg-gradient-to-b from-black/5 dark:from-white/5 to-transparent blur-3xl"
        initial={{ rotate: -18, opacity: 0 }}
        whileInView={{ rotate: -14, opacity: 0.12 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      <motion.div
        className="absolute -right-[20%] bottom-[-10%] h-[160vh] w-[60vw] bg-gradient-to-t from-black/5 dark:from-white/4 to-transparent blur-[64px]"
        initial={{ rotate: 14, opacity: 0 }}
        whileInView={{ rotate: 10, opacity: 0.1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.08, ease: "easeOut" }}
      />
    </div>
  );
});

/* -------------------------
   Tabs component
   ------------------------- */
function Tabs({
  active,
  onChange,
  accents,
  isLight,
}: {
  active: "education" | "achievements";
  onChange: (t: "education" | "achievements") => void;
  accents: string[];
  isLight: boolean;
}) {
  return (
    <div className="flex border-b border-gray-300 dark:border-white/20">
      <TabButton
        active={active === "education"}
        onClick={() => onChange("education")}
        icon="🎓"
        label="Education"
        accents={accents}
        isLight={isLight}
      />
      <TabButton
        active={active === "achievements"}
        onClick={() => onChange("achievements")}
        icon="🏆"
        label="Achievements"
        accents={accents}
        isLight={isLight}
      />
    </div>
  );
}

const TabButton = memo(function TabButton({
  active,
  onClick,
  icon,
  label,
  accents,
  isLight,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  accents: string[];
  isLight: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex-1 px-4 py-3 sm:px-5 sm:py-3.5 font-bold text-sm transition-all duration-300 hover:bg-white/5"
    >
      {active && (
        <motion.div
          layoutId="activeTabIndicator"
          className="absolute inset-x-0 bottom-0 h-1"
          style={{ background: `linear-gradient(90deg, ${accents[0]}, ${accents[1]})` }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
        />
      )}
      <span
        className={`flex items-center justify-center gap-2 ${active ? (isLight ? "text-gray-900" : "text-white") : (isLight ? "text-gray-700" : "text-neutral-300")}`}
      >
        <span className="text-xl">{icon}</span>
        {label}
      </span>
    </button>
  );
});

/* -------------------------
   Education Timeline
   ------------------------- */
type EducationItem = {
  period: string;
  degree: string;
  institution: string;
  cgpa: string;
  color: string;
  icon?: string;
};

function EducationTimeline({ accents, isLight }: {
  accents: string[];
  isLight: boolean;
}) {
  const education: EducationItem[] = [
    {
      period: "2024–2028",
      degree: "B.Tech, Electrical Engineering",
      institution: "Dr. B.C. Roy Engineering College",
      cgpa: "Current CGPA: 7.2 (5th semester)",
      color: accents[0],
      icon: "🎓",
    },
    {
      period: "2024",
      degree: "Higher Secondary Education",
      institution: "Raghunathpur G.D. Lang Institution",
      cgpa: "74.8%",
      color: accents[2],
      icon: "📘",
    },
    {
      period: "2022",
      degree: "Secondary Education",
      institution: "Raghunathpur G.D. Lang Institution",
      cgpa: "80%",
      color: "#f87171",
      icon: "🏫",
    },
  ];

  return (
    <motion.div variants={listContainer} initial="hidden" animate="show" className="relative max-w-full">
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-full w-[2px] hidden md:block z-0">
        <div
          className="h-full w-[2px]"
          style={{
            background: `linear-gradient(to bottom, ${accents[0]}, ${accents[1]})`,
          }}
        />
      </div>

      <div className="space-y-4 sm:space-y-5">
        {education.map((e, i) => {
          const leftSide = i % 2 === 0;
          return (
            <motion.div
              key={e.period}
              variants={listItem}
              className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-stretch max-w-full"
            >
              <div className={`${leftSide ? "md:col-start-1" : "md:col-start-2"} max-w-full`}>
                <motion.div
                  whileHover={{
                    scale: 1.02,
                    y: -4
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="relative z-20 rounded-xl border border-gray-300 dark:border-white/25 bg-white/80 dark:bg-white/10 backdrop-blur-xl px-4 sm:px-5 py-4 sm:py-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(255,255,255,0.06)] max-w-full overflow-hidden"
                  style={{
                    background: isLight ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.10)",
                    borderColor: isLight ? "rgba(203,213,225,0.8)" : "rgba(255,255,255,0.15)",
                    color: isLight ? "#111827" : "#ffffff",
                  }}
                >
                  <span
                    className={`absolute top-1/2 -translate-y-1/2 hidden md:block w-2.5 h-2.5 rounded-full border ${isLight ? "border-cyan-400" : "border-white/40"}`}
                    style={{
                      backgroundColor: e.color,
                      left: leftSide ? ("calc(100% + 10px)" as string) : undefined,
                      right: !leftSide ? ("calc(100% + 10px)" as string) : undefined,
                    }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 hidden md:block h-[2px]"
                    style={{
                      width: "36px",
                      background: leftSide
                        ? `linear-gradient(90deg, ${e.color}, transparent)`
                        : `linear-gradient(90deg, transparent, ${e.color})`,
                      left: leftSide ? "calc(100% - 1px)" : undefined,
                      right: !leftSide ? "calc(100% - 1px)" : undefined,
                    }}
                  />
                  <div className="flex items-start gap-3 sm:gap-3.5">
                    <div
                      className="shrink-0 rounded-lg p-2 text-lg"
                      style={{ background: `${e.color}1A`, border: "1px solid rgba(255,255,255,0.15)" }}
                      aria-hidden="true"
                    >
                      {e.icon ?? "🎯"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span
                          className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{ color: e.color, background: `${e.color}26`, border: "1px solid rgba(255,255,255,0.12)" }}
                        >
                          {e.period}
                        </span>
                        <span className="text-xs" style={{ color: isLight ? "#64748b" : "rgba(255,255,255,0.75)" }}>•</span>
                        <span className="text-xs" style={{ color: isLight ? "#64748b" : "rgba(255,255,255,0.75)" }}>Secured {e.cgpa}</span>
                      </div>
                      <h4 className="mt-1 text-base sm:text-lg font-bold" style={{ color: isLight ? "#111827" : "#ffffff" }}>{e.degree}</h4>
                      <p className={tinyMuted.replace("100/80", "100/85")} style={{ color: isLight ? "#475569" : "#e5e7eb" }}>{e.institution}</p>
                      <div className="mt-3 h-1 w-full overflow-hidden rounded-full" style={{ background: isLight ? "rgba(226,232,240,0.9)" : "rgba(255,255,255,0.15)" }}>
                        <motion.div
                          variants={barGrow("100%")}
                          initial="hidden"
                          whileInView="show"
                          viewport={{ once: true }}
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, ${accents[0]}, ${accents[1]})` }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
              <div className="hidden md:block" />
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* -------------------------
   AchievementsGrid
   ------------------------- */
const AchievementsGrid = memo(function AchievementsGrid({ isLight }: { isLight: boolean }) {
  // for now all same image, later change per card
  const achievements: { title: string; subtitle: string; image: string }[] = [
    { title: "Google Cloud Arcade", subtitle: "Achieve 3X Time Legend Milestone", image: "/IMG_20260422_094249.jpg" },
    { title: "Complete The Specialized Workshop", subtitle: "Building Real-Time Surplus Engine With Gemini & AlloyDB", image: "/Building Real-Time Surplus Engine With Gemini & AlloyDB.jpg" },
    { title: "GDG On Campus BCREC", subtitle: "Place Among The Top 100 Performers", image: "/Rupak_Chatterjee_StudyJam_BCREC_page-0001.jpg" },
    { title: "GCSJ (SPEC)", subtitle: "Top Performer In GCSJ 2K25", image: "/GCSJ(SPEC)_page-0001.jpg" },
    { title: "Hacktoberfest 2026", subtitle: "Achieved Hacktoberfest 2026 Completionist Recognition", image: "/hacktoberfest-2026-completionist-certificate-2026_page-0001.jpg" },
    { title: "CareerVerse", subtitle: "Participated in the CareerVerse event & Achieve Gold Performance Award.", image: "/careerverse_2026_checklist_gold_certificate_page-0001.jpg" }
  ]

  const [isTouch, setIsTouch] = useState(false)
  const [selectedCertificate, setSelectedCertificate] = useState<{
    image: string
    title: string
  } | null>(null)
  const [imageError, setImageError] = useState(false)
  useEffect(() => {
    if (typeof window === "undefined") return
    setIsTouch(("ontouchstart" in window) || (navigator.maxTouchPoints ?? 0) > 0)
  }, [])

  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  // close on outside tap / click
  useEffect(() => {
    const handler = (e: TouchEvent | MouseEvent) => {
      if (!containerRef.current) return
      const target = e.target as Node | null
      if (target && !containerRef.current.contains(target)) {
        setOpenIndex(null)
      }
    }
    document.addEventListener("touchstart", handler, { passive: true })
    document.addEventListener("mousedown", handler)
    return () => {
      document.removeEventListener("touchstart", handler)
      document.removeEventListener("mousedown", handler)
    }
  }, [])

  return (
    <motion.div
      ref={containerRef}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {achievements.map((item, idx) => {
        const isOpen = openIndex === idx

        return (
          <motion.div
            key={`${item.title}-${idx}`}
            initial={{ scale: 1, opacity: 1 }}
            whileHover={
              !isTouch
                ? {
                  scale: 1.02,
                  y: -4
                }
                : {}
            }
            transition={{ duration: 0.25 }}
            className="group relative rounded-xl border border-gray-300 dark:border-white/20 bg-white/80 dark:bg-white/10 backdrop-blur-xl overflow-hidden cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(255,255,255,0.06)]"
            style={{
              minHeight: 140,
              background: isLight ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.10)",
              borderColor: isLight ? "rgba(203,213,225,0.8)" : "rgba(255,255,255,0.15)",
            }}
            onClick={() => {
              setImageError(false)
              setSelectedCertificate({
                image: item.image,
                title: item.title,
              })
            }}
          >
            {/* Text content – always visible */}
            <div className="relative z-10 p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <h4 className="text-sm font-semibold" style={{ color: isLight ? "#111827" : "#ffffff" }}>{item.title}</h4>
                <div className="text-xs" style={{ color: isLight ? "#64748b" : "rgba(255,255,255,0.8)" }}>🏅</div>
              </div>
              <p className="text-xs" style={{ color: isLight ? "#475569" : "#e5e7eb" }}>{item.subtitle}</p>
            </div>

            {/* DESKTOP: image slides up on hover */}
            <img
              src={item.image}
              alt={`${item.title} certificate`}
              loading="lazy"
              className="
                hidden md:block
                pointer-events-none
                absolute inset-0 w-full h-full object-cover
                translate-y-full opacity-0
                transition-all duration-300 ease-out
                group-hover:translate-y-0 group-hover:opacity-100
              "
            />

            {/* MOBILE/TABLET: tap to show image */}
            <AnimatePresence>
              {isTouch && isOpen && (
                <motion.div
                  key="mobile-overlay"
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "100%", opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="absolute inset-0 z-20 flex items-end"
                  style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.0), rgba(0,0,0,0.5))" }}
                >
                  <div className="w-full">
                    <img
                      src={item.image}
                      alt={`${item.title} certificate`}
                      loading="lazy"
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-3 backdrop-blur-sm" style={{ background: isLight ? "rgba(255,255,255,0.92)" : "rgba(0,0,0,0.6)", color: isLight ? "#111827" : "#ffffff" }}>
                      <h4 className="font-bold text-sm">{item.title}</h4>
                      <p className="text-xs mt-1" style={{ color: isLight ? "#475569" : "rgba(255,255,255,0.85)" }}>
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
      <AnimatePresence>
        {selectedCertificate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-white/80 dark:bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-auto"
            onClick={() => setSelectedCertificate(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[calc(100dvh-2rem)] max-w-6xl w-full flex flex-col items-center overflow-y-auto"
            >
              <button
                onClick={() => setSelectedCertificate(null)}
                className="absolute top-5 right-5 z-[10001] bg-red-500/40 backdrop-blur-md text-white px-4 py-2 rounded-lg border border-red-400/30"
              >
                ✕
              </button>

              <a
                href={selectedCertificate.image}
                download
                className="fixed top-5 left-5 z-[10001] bg-white/20 dark:bg-cyan-500/20 backdrop-blur-xl border border-cyan-400/30 text-cyan-700 dark:text-cyan-100 px-4 py-2 rounded-xl shadow-lg hover:bg-cyan-500/30 transition-all duration-300"
              >
                Download
              </a>

              <div className="flex w-full items-center justify-center rounded-xl bg-white p-2 shadow-2xl">
                {imageError ? (
                  <div
                    role="img"
                    aria-label={`${selectedCertificate.title} image unavailable`}
                    className={`flex min-h-48 w-full items-center justify-center rounded-lg border px-6 text-center text-sm ${
                      isLight
                        ? "border-slate-300 bg-slate-100 text-slate-700"
                        : "border-white/20 bg-slate-900 text-slate-200"
                    }`}
                  >
                    Certificate image could not be loaded.
                  </div>
                ) : (
                  <img
                    src={selectedCertificate.image}
                    alt={selectedCertificate.title}
                    onError={() => setImageError(true)}
                    className="block h-auto w-auto max-w-full max-h-[65vh] object-contain rounded-lg"
                  />
                )}
              </div>

              <div className="mt-3 text-center text-gray-900 dark:text-white font-semibold">
                {selectedCertificate.title}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
})



/* -------------------------
   GeekforgeeksStats
   ------------------------- */
const GeekforgeeksStats = memo(function GeekforgeeksStats({ accents, isLight }: { accents: string[]; isLight: boolean }) {

  const stats = {
    easy: { solved: 32, total: 1000, beats: 55 },
    medium: { solved: 76, total: 1000, beats: 62 },
    hard: { solved: 25, total: 1000, beats: 35 },
    rank: "120000",
    badges: "09",
    reputation: "N/A",
  };

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className={`${cardBase} p-5 sm:p-6`}
      style={{
        background: isLight ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.10)",
        borderColor: isLight ? "rgba(203,213,225,0.8)" : "rgba(255,255,255,0.15)",
        color: isLight ? "#111827" : "#ffffff",
      }}
    >
      <div className="flex items-center gap-3 mb-4">
        <img
          src={gfglogo}
          alt="GeeksforGeeks"
          className="w-10 h-10 object-contain"
        />
        <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-cyan-500 to-purple-500 bg-clip-text text-transparent">Geekforgeeks</h3>
      </div>

      <div className="flex items-center gap-4 sm:gap-6 mb-4">
        <RadialStat
          primary={accents[0]}
          secondary={accents[1]}
          innerTop="133"
          innerBottom="Solved"
          isLight={isLight}
        />
        <div className="grid grid-cols-3 gap-3 flex-1">
          <StatBox
            label="Rank"
            value={stats.rank}
            isLight={isLight}
          />

          <StatBox
            label="Badges"
            value={stats.badges}
            isLight={isLight}
          />

          <StatBox
            label="Reputation"
            value={stats.reputation}
            isLight={isLight}
          />
        </div>
      </div>

      <div className="space-y-3">
        <ProgressBar label="Easy" solved={stats.easy.solved} total={stats.easy.total} beats={stats.easy.beats} color="#22d3ee" delay={0.2} isLight={isLight} />
        <ProgressBar label="Medium" solved={stats.medium.solved} total={stats.medium.total} beats={stats.medium.beats} color="#34d399" delay={0.25} isLight={isLight} />
        <ProgressBar label="Hard" solved={stats.hard.solved} total={stats.hard.total} beats={stats.hard.beats} color="#f87171" delay={0.3} isLight={isLight} />
      </div>
    </motion.div>
  );
});

type GithubProfile = { name: string | null; avatar_url: string; public_repos: number; followers: number; following: number };
type GithubRepository = { id: number; name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number; forks_count: number; updated_at: string; languages_url: string };
type GithubData = { profile: GithubProfile; repositories: GithubRepository[]; languages: Array<{ name: string; bytes: number }>; stars: number; forks: number };

const LiveGithubStats = memo(function LiveGithubStats({ accents }: { accents: string[] }) {
  const cacheKey = "github-stats-Rupakrc9776";
  const cacheDuration = 24 * 60 * 60 * 1000;
  const fallbackData: GithubData = {
    profile: { name: "Rupakrc9776", avatar_url: "", public_repos: 12, followers: 3, following: 2 },
    repositories: [
      { id: -1, name: "Repository unavailable", html_url: "https://github.com/Rupakrc9776", description: "Repository details will appear when GitHub data is available.", language: null, stargazers_count: 0, forks_count: 0, updated_at: "", languages_url: "" },
      { id: -2, name: "Repository unavailable", html_url: "https://github.com/Rupakrc9776", description: "Repository details will appear when GitHub data is available.", language: null, stargazers_count: 0, forks_count: 0, updated_at: "", languages_url: "" },
      { id: -3, name: "Repository unavailable", html_url: "https://github.com/Rupakrc9776", description: "Repository details will appear when GitHub data is available.", language: null, stargazers_count: 0, forks_count: 0, updated_at: "", languages_url: "" },
    ],
    languages: [
      { name: "Python", bytes: 29 },
      { name: "HTML", bytes: 24 },
      { name: "CSS", bytes: 20 },
      { name: "TypeScript", bytes: 16 },
      { name: "JavaScript", bytes: 10 },
    ],
    stars: 6,
    forks: 0,
  };
  const [isLight, setIsLight] = useState(false);
  const [data, setData] = useState<GithubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  useEffect(() => {
    const updateTheme = () => setIsLight(!document.documentElement.classList.contains("dark"));
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true); setHasError(false);
      let cachedData: GithubData | null = null;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as { timestamp: number; data: GithubData };
          if (Date.now() - parsed.timestamp < cacheDuration) {
            cachedData = parsed.data;
            setData(parsed.data);
          }
        }
        const [profileResponse, repositoriesResponse] = await Promise.all([fetch("https://api.github.com/users/Rupakrc9776"), fetch("https://api.github.com/users/Rupakrc9776/repos?per_page=100&sort=updated")]);
        const responseErrors = await Promise.all([profileResponse.clone(), repositoriesResponse.clone()].map(async (response) => await response.json().catch(() => ({})) as { message?: string }));
        if ([profileResponse, repositoriesResponse].some((response, index) => response.status === 403 && responseErrors[index].message?.toLowerCase().includes("api rate limit exceeded"))) {
          if (!cancelled) setData(cachedData ?? fallbackData);
          return;
        }
        if (!profileResponse.ok || !repositoriesResponse.ok) throw new Error("GitHub request failed");
        const profile = await profileResponse.json() as GithubProfile;
        const repositories = (await repositoriesResponse.json() as Array<GithubRepository & { fork?: boolean }>)
          .filter((repository) => !repository.fork)
          .sort((first, second) => new Date(second.updated_at).getTime() - new Date(first.updated_at).getTime());
        const totals = repositories.reduce<Record<string, number>>((result, repository) => { if (repository.language) result[repository.language] = (result[repository.language] ?? 0) + 1; return result; }, {});
        if (cancelled) return;
        const nextData = { profile, repositories, languages: Object.entries(totals).map(([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes), stars: repositories.reduce((total, repository) => total + repository.stargazers_count, 0), forks: repositories.reduce((total, repository) => total + repository.forks_count, 0) };
        setData(nextData);
        localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: nextData }));
      } catch { if (!cancelled) setData(cachedData ?? fallbackData); } finally { if (!cancelled) setLoading(false); }
    };
    void load();
    return () => { cancelled = true; };
  }, []);
  const languageTotal = useMemo(() => data?.languages.reduce((total, language) => total + language.bytes, 0) ?? 0, [data]);
  return (
    <motion.div initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={{ once: true }} className="rounded-2xl border border-slate-300 bg-white p-5 text-slate-900 backdrop-blur-xl shadow-lg sm:p-6 dark:border-white/10 dark:bg-black/60 dark:text-white dark:shadow-none" style={{ background: isLight ? "#ffffff" : "rgba(255,255,255,0.08)", borderColor: isLight ? "rgb(203,213,225)" : "rgba(255,255,255,.15)" }}>
      <div className="mb-6 flex items-center gap-3">
        <FaGithub className="h-8 w-8 shrink-0 text-slate-900 dark:text-white" />
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white" style={{ background: `linear-gradient(135deg, ${accents[0]}, ${accents[1]})`, WebkitBackgroundClip: "text" }}>
          GitHub Stats
        </h3>
        <span className="ml-auto rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-500">
          Live
        </span>
      </div>
      {loading && <div className="h-72 animate-pulse rounded-xl bg-slate-200/60 dark:bg-white/10" aria-label="Loading GitHub data" />}
      {hasError && !loading && !data && <div className="py-16 text-center text-slate-600 dark:text-slate-400">Unable to load GitHub data</div>}
      {data && !loading && <div className="space-y-6 opacity-100"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><GithubStatCard label="Repositories" value={data.profile.public_repos} icon={<FaGithub className="text-slate-900 dark:text-white" />} /><GithubStatCard label="Total Stars" value={data.stars} icon={<FaStar className="text-slate-900 dark:text-white" />} /><GithubStatCard label="Followers" value={data.profile.followers} icon={<span className="text-slate-900 dark:text-white">◎</span>} /><GithubStatCard label="Following" value={data.profile.following} icon={<span className="text-slate-900 dark:text-white">↗</span>} /></div><div><div className="mb-3 flex items-baseline justify-between"><h4 className="font-semibold text-slate-900 dark:text-white">Top Languages</h4><span className="text-xs text-slate-600 dark:text-slate-400">by bytes</span></div><div className="space-y-3">{data.languages.map((language, index) => <GithubLanguageBar key={language.name} name={language.name} percentage={languageTotal ? Math.max(4, language.bytes / languageTotal * 100) : 0} delay={index * 0.08} />)}</div></div><div><h4 className="mb-3 font-semibold text-slate-900 dark:text-white">Latest Repositories</h4><div className="grid gap-3">{data.repositories.slice(0, 3).map((repository) => <motion.a key={repository.id} href={repository.html_url} target="_blank" rel="noreferrer" whileHover={{ y: -3, scale: 1.01 }} transition={{ type: "spring", stiffness: 350, damping: 24 }} className="rounded-xl border border-slate-200/70 bg-white/50 p-4 text-slate-600 hover:border-cyan-400/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"><div className="flex flex-wrap items-start justify-between gap-2"><h5 className="font-semibold text-slate-900 dark:text-white">{repository.name}</h5><span className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Open on GitHub ↗</span></div><p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{repository.description || "No description provided."}</p><div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">{repository.language && <span className="rounded-full bg-violet-400/15 px-2 py-1 text-violet-600 dark:text-violet-200">{repository.language}</span>}<span className="text-slate-500 dark:text-slate-400"><FaStar className="mr-1 inline text-slate-500 dark:text-slate-400" />{repository.stargazers_count}</span><span className="text-slate-500 dark:text-slate-400"><FaCodeBranch className="mr-1 inline text-slate-500 dark:text-slate-400" />{repository.forks_count}</span></div></motion.a>)}</div></div></div>}
    </motion.div>
  );
});

const GithubStatCard = ({ label, value, icon }: { label: string; value: number; icon: ReactNode }) => {
  const springValue = useSpring(0, { stiffness: 80, damping: 18 });
  const roundedValue = useTransform(springValue, (latest) => Math.round(latest).toLocaleString());
  useEffect(() => { springValue.set(value); }, [springValue, value]);
  return <motion.div whileHover={{ y: -5, scale: 1.025 }} transition={{ type: "spring", stiffness: 360, damping: 22 }} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-sm dark:border-white/10 dark:bg-white/10"><div className="relative flex items-center gap-2 text-cyan-600 dark:text-cyan-300">{icon}<span className="text-lg font-bold text-slate-900 dark:text-white"><motion.span>{roundedValue}</motion.span></span></div><p className="relative mt-1 text-xs text-slate-600 dark:text-slate-400">{label}</p></motion.div>;
};

const GithubLanguageBar = ({ name, percentage, delay }: { name: string; percentage: number; delay: number }) => <div><div className="mb-1 flex justify-between text-xs font-medium"><span className="text-slate-900 dark:text-white">{name}</span><span className="text-slate-600 dark:text-slate-300">{percentage.toFixed(1)}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"><motion.div initial={{ width: 0 }} whileInView={{ width: `${percentage}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay, ease: "easeOut" }} className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" /></div></div>;

/* -------------------------
   Supporting small components
   ------------------------- */
const RadialStat = memo(function RadialStat({
  primary,
  secondary,
  innerTop,
  innerBottom,
  isLight,
}: {
  primary: string;
  secondary: string;
  innerTop: string;
  innerBottom: string;
  isLight: boolean;
}) {
  return (
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96" aria-hidden>
        <circle cx="48" cy="48" r="40" stroke="rgba(180,180,180,0.35)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="48"
          cy="48"
          r="40"
          stroke="url(#gradient-Geekforgeeks)"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 0.75 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2 }}
        />
        <defs>
          <linearGradient id="gradient-Geekforgeeks" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold" style={{ color: isLight ? "#111827" : "#ffffff" }}>{innerTop}</span>
        <span className="text-[10px]" style={{ color: isLight ? "#475569" : "rgba(255,255,255,0.75)" }}>{innerBottom}</span>
      </div>
    </div>
  );
});

const StatBox = memo(function StatBox({
  label,
  value,
  isLight,
}: {
  label: string;
  value: string;
  isLight: boolean;
}) {
  return (
    <motion.div
      initial={{ scale: 0.98, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="rounded-xl p-3 text-center backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(255,255,255,0.06)] transition-all duration-300"
      style={{
        background: isLight
          ? "rgba(248,250,252,.95)"
          : "rgba(255,255,255,.08)",

        border: isLight
          ? "1px solid rgba(203,213,225,.8)"
          : "1px solid rgba(255,255,255,.15)",
      }}
    >
      <div className="text-sm sm:text-base font-bold" style={{ color: isLight ? "#111827" : "#ffffff" }}>{value}</div>
      <div className="text-xs" style={{ color: isLight ? "#475569" : "rgba(255,255,255,0.7)" }}>{label}</div>
    </motion.div>
  );
});

function ProgressBar({
  label,
  solved,
  total,
  beats,
  color,
  delay,
  isLight,
}: {
  label: string;
  solved: number;
  total: number;
  beats: number;
  color: string;
  delay: number;
  isLight: boolean;
}) {
  const percentage = (solved / total) * 100;
  return (
    <div className="max-w-full">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium" style={{ color: isLight ? "#111827" : "#f8fafc" }}>{label}</span>
        <div className="flex items-center gap-2 text-xs" style={{ color: isLight ? "#475569" : "rgba(255,255,255,0.7)" }}>
          <span>
            {solved}/{total}
          </span>
          <span>Beats: {beats}%</span>
        </div>
      </div>
      <div className="relative h-2 rounded-full overflow-hidden" style={{ background: isLight ? "rgba(226,232,240,0.9)" : "rgba(255,255,255,0.15)" }}>
        <motion.div
          variants={barGrow(`${percentage}%`, delay)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}

/* -------------------------
   GitHubStats
   ------------------------- */
export const GitHubStats = memo(function GitHubStats({
  accents,
}: {
  accents: string[];
}) {
  const cacheKey = "github-stats-Rupakrc9776";
  const cacheDuration = 24 * 60 * 60 * 1000;
  const [isLight, setIsLight] = useState(false);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

    const load = async () => {
      let cachedData: any = null;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as { timestamp: number; data: any };
          if (Date.now() - parsed.timestamp < cacheDuration) {
            cachedData = parsed.data;
            setData(cachedData);
          }
        }

        const [profileResponse, repositoriesResponse] = await Promise.all([
          fetch(
            "https://api.github.com/users/Rupakrc9776"
          ),
          fetch(
            "https://api.github.com/users/Rupakrc9776/repos?sort=updated&per_page=100"
          ),
        ]);

        const responseErrors = await Promise.all(
          [profileResponse, repositoriesResponse].map(async (response) =>
            await response.clone().json().catch(() => ({})) as { message?: string }
          )
        );
        const rateLimited = [profileResponse, repositoriesResponse].some(
          (response, index) =>
            response.status === 403 &&
            responseErrors[index].message?.toLowerCase().includes("api rate limit exceeded")
        );
        if (rateLimited) {
          if (!cachedData) setData(null);
          return;
        }
        if (!profileResponse.ok || !repositoriesResponse.ok) {
          throw new Error("GitHub request failed");
        }

        const profile = await profileResponse.json();
        const repos = await repositoriesResponse.json();

        const latest = repos
          .filter((r: any) => !r.fork)
          .sort(
            (a: any, b: any) =>
              new Date(b.updated_at).getTime() -
              new Date(a.updated_at).getTime()
          )
          .slice(0, 3);

        const totals: Record<string, number> = {};

        latest.forEach((repo: any) => {
          if (repo.language) {
            totals[repo.language] = (totals[repo.language] || 0) + 1;
          }
        });

        const languages = Object.entries(totals)
          .map(([name, count]) => ({
            name,
            percentage: (count / latest.length) * 100,
          }))
          .sort((a, b) => b.percentage - a.percentage);

        setData({
          profile,
          latest,
          languages,
        });
        localStorage.setItem(
          cacheKey,
          JSON.stringify({ timestamp: Date.now(), data: { profile, latest, languages } })
        );
      } catch {
        setData(cachedData);
      } finally {
        setLoading(false);
      }
    };

    load();

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      className="rounded-2xl border border-slate-300 bg-white p-6 backdrop-blur-xl shadow-lg dark:border-white/10 dark:bg-slate-900/55 dark:shadow-none"

      style={{
        background: isLight ? "#ffffff" : "rgba(15,23,42,.55)",
        borderColor: isLight ? "#CBD5E1" : "rgba(255,255,255,.12)",
        boxShadow: isLight
          ? "0 10px 30px rgba(15,23,42,.08)"
          : "0 0 40px rgba(34,211,238,.08)",
        color: isLight ? "#0F172A" : "#FFFFFF",
      }}
    >
      <div className="flex items-center gap-3 mb-6">
        <FaGithub
          className="h-8 w-8 shrink-0 text-slate-900 dark:text-white"
          style={{
            color: isLight ? "#111827" : "#ffffff",
          }}
        />

        <h3
          className="text-2xl font-bold text-slate-900 dark:text-white"
          style={{
            background: `linear-gradient(135deg, ${accents[0]}, ${accents[1]})`,
            WebkitBackgroundClip: "text",
          }}
        >
          GitHub Stats
        </h3>

        <span
          className="ml-auto text-xs px-3 py-1 rounded-full border"
          style={{
            color: "#10B981",
            borderColor: "#6EE7B7",
            background: "rgba(16,185,129,.08)",
          }}
        >
          LIVE
        </span>
      </div>

      {loading ? (
        <div
          className="text-center py-16"
          style={{ color: isLight ? "#4B5563" : "#94A3B8" }}
        >
          Loading GitHub...
        </div>
      ) : !data ? (
        <div
          className="text-center py-16"
          style={{ color: isLight ? "#4B5563" : "#94A3B8" }}
        >
          GitHub API rate limit reached.
        </div>
      ) : (
        <div className="opacity-100">
          <div className="grid grid-cols-2 gap-4 mb-8">
            {[
              {
                label: "Repositories",
                value: data.profile.public_repos,
                icon: "📦",
              },
              { label: "Stars", value: 6, icon: "⭐" },
              { label: "Followers", value: data.profile.followers, icon: "👥" },
              { label: "Following", value: data.profile.following, icon: "↗" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 transition hover:scale-[1.02] dark:border-white/10 dark:bg-white/5 dark:text-white"
                style={{
                  background: isLight
                    ? "#F8FAFC"
                    : "rgba(255,255,255,.05)",
                  borderColor: isLight
                    ? "#E2E8F0"
                    : "rgba(255,255,255,.08)",
                  color: isLight ? "#0F172A" : "#FFFFFF",
                }}
              >
                <div className="mb-2 text-xl text-slate-900 dark:text-white">{item.icon}</div>

                <div
                  className="text-2xl font-bold text-slate-900 dark:text-white"
                >
                  {item.value}
                </div>

                <div
                  className="text-sm text-slate-600 dark:text-slate-400"
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <h4
            className="mb-4 text-lg font-semibold text-slate-900 dark:text-white"
          >
            Top Languages
          </h4>

          <div className="space-y-4 mb-8">
            {data.languages.map((lang: any, index: number) => (
              <div key={lang.name}>
                <div className="flex justify-between mb-1">
                  <span
                    className="text-slate-800 dark:text-slate-200"
                  >
                    {lang.name}
                  </span>

                  <span
                    className="text-slate-600 dark:text-slate-400"
                  >
                    {lang.percentage.toFixed(1)}%
                  </span>
                </div>

                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{
                    background: isLight ? "#E5E7EB" : "#334155",
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${lang.percentage}%` }}
                    transition={{ delay: index * 0.1 }}
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${accents[0]}, ${accents[1]})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <h4
            className="mb-4 text-lg font-semibold text-slate-900 dark:text-white"
          >
            Latest Repositories
          </h4>

          <div className="space-y-4">
            {data.latest.map((repo: any) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 transition hover:-translate-y-1 dark:border-white/10 dark:bg-white/5 dark:text-white"
                style={{
                  background: isLight
                    ? "#F8FAFC"
                    : "rgba(255,255,255,.04)",
                  borderColor: isLight
                    ? "#E2E8F0"
                    : "rgba(255,255,255,.08)",
                }}
              >
                <div
                  className="font-semibold text-slate-900 dark:text-white"
                >
                  {repo.name}
                </div>

                <div
                  className="mt-1 text-sm text-slate-600 dark:text-slate-400"
                >
                  {repo.description || "No description available."}
                </div>

                <div
                  className="mt-3 flex gap-4 text-xs text-slate-500 dark:text-slate-400"
                >
                  <span>{repo.language || "N/A"}</span>
                  <span>⭐ {repo.stargazers_count}</span>
                  <span>🍴 {repo.forks_count}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
});