"use client";

import { useEffect, useState } from "react";
import { RotateCcw, ArrowRight, Check, Link2, MousePointer2, Sparkles } from "lucide-react";
import styles from "./link-demo.module.css";

const sample = "example.com/videos/summer-highlights";

export function LinkDemo() {
  const [run, restart] = useState(0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function play() {
      window.clearTimeout(timer);
      if (motion.matches && !run) return;
      const start = performance.now();
      function tick() {
        const elapsed = performance.now() - start;
        setStep(Math.min(124, Math.floor(elapsed / 50)));
        if (elapsed >= 6200) {
          if (!motion.matches) timer = window.setTimeout(play, 50);
        } else {
          timer = window.setTimeout(tick, 50);
        }
      }
      tick();
    }
    play();
    function update() {
      window.clearTimeout(timer);
      if (motion.matches) setStep(0);
      else play();
    }
    motion.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", update);
    };
  }, [run]);

  const done = step >= 83;
  const typing = step >= 16 && step < 60;
  const pressing = (step >= 13 && step < 17) || (step >= 76 && step < 81);
  const target = step < 6 ? "start" : step < 60 ? "input" : step < 94 ? "button" : "result";
  return (
    <figure aria-label="Demo of a long URL becoming a SharkVault short link"
      className="glow-card mt-12 w-full max-w-4xl select-none p-5 text-left sm:p-8">
      <figcaption className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-400/15 text-blue-400">
          <Sparkles size={20} />
        </span>
        <span>
          <span className="block text-lg font-semibold">Shorten a link</span>
          <span className="text-sm text-slate-400">Paste a long URL to get a short link.</span>
        </span>
        <button type="button" onClick={() => { setStep(0); restart(n => n + 1); }}
          className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-blue-400/30 px-3 py-2 text-xs text-blue-200 hover:bg-blue-400/15">
          <RotateCcw size={14} /> Replay demo
        </button>
      </figcaption>
      <div aria-hidden="true" className="relative mt-6 flex flex-col gap-3 sm:flex-row">
        <div data-typing={typing} className={styles.field + " relative flex h-12 min-w-0 items-center gap-3 rounded-xl border border-blue-500/25 bg-[#091324] px-3 sm:flex-1"}>
          <Link2 className="size-4 shrink-0 text-blue-400" />
          <div className="relative min-w-0 flex-1 overflow-hidden whitespace-nowrap text-sm">
            {done ? <span className="text-sky-300">sharkvault.net/a7K9pQ2</span>
              : step < 16 ? <span className="text-slate-400">Paste your link here</span>
              : <span dir="rtl" className="block overflow-hidden text-left"><bdi dir="ltr">{sample.slice(0, step - 16)}{typing && <span className="text-sky-300">▏</span>}</bdi></span>}
          </div>
        </div>
        <div data-pressed={pressing && target === "button"} className={styles.action + " glow-btn btn-brand relative grid h-12 w-full place-items-center rounded-xl text-sm font-semibold sm:w-36"}>
          <span className="flex items-center gap-2">{done ? <>Done <Check size={16}/></> : <>Shorten <ArrowRight size={16}/></>}</span>
        </div>
        <MousePointer2 data-target={target} data-pressed={pressing} className={styles.cursor} size={32} fill="white" stroke="#10254a" strokeWidth={1.5}/>
      </div>
    </figure>
  );
}
