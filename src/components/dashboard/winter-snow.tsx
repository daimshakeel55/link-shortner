"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./winter-snow.module.css";

function flakes(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const depth = Math.random();
    const size = 1.4 + depth * 3.2;
    const duration = 15 + (1 - depth) * 20 + Math.random() * 6;
    return {
      left: ((i + Math.random()) / count) * 100 + "%",
      width: size,
      height: size,
      opacity: 0.22 + Math.random() * 0.46,
      animationDuration: duration + "s",
      animationDelay: -Math.random() * duration + "s",
      "--drift": (i % 2 ? 1 : -1) * (10 + Math.random() * 26) + "px",

    } as CSSProperties;
  });
}

export function WinterSnow() {
  const [particles, setParticles] = useState<CSSProperties[]>([]);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 800px)");
    function sync() {
      if (!motion.matches && !document.hidden) {
        const next = flakes(small.matches ? 30 : 64);
        setParticles(current => current.length === next.length ? current : next);
      } else {
        setParticles([]);
      }
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    small.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      small.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  if (!particles.length) return null;
  return (
    <div aria-hidden="true" className={styles.snow}>
      {particles.map((style, i) => <i key={i} style={style} />)}
    </div>
  );
}
