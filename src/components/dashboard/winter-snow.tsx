"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./winter-snow.module.css";

function flakes() {
  return Array.from({ length: 88 }, (_, i) => {
    const depth = Math.random();
    const size = 1.4 + depth * 3.2;
    const duration = 15 + (1 - depth) * 20 + Math.random() * 6;
    return {
      left: ((i + Math.random()) / 88) * 100 + "%",
      width: size,
      height: size,
      opacity: 0.22 + Math.random() * 0.46,
      animationDuration: duration + "s",
      animationDelay: -Math.random() * duration + "s",
      "--drift": (i % 2 ? 1 : -1) * (10 + Math.random() * 26) + "px",
      "--sway": (3 + Math.random() * 5) + "s",
    } as CSSProperties;
  });
}

export function WinterSnow() {
  const [particles, setParticles] = useState<CSSProperties[]>([]);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = new Date();
      const month = now.getMonth();
      const winter = month === 11 || month < 2;
      if (winter && !motion.matches && !document.hidden) {
        const next = flakes();
        setParticles(current => current.length ? current : next);
      } else {
        setParticles([]);
      }
      const midnight = new Date(now.getFullYear(), month, now.getDate() + 1);
      timer = window.setTimeout(sync, midnight.getTime() - now.getTime() + 100);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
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
