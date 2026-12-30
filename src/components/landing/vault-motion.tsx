"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check, Link2, Copy, ChartNoAxesCombined } from "lucide-react";
import s from "@/app/vault.module.css";

const sections = [["home","Home"],["shorten","Shorten"],["about","About"],["how","How it works"],["faq","FAQ"]];
export function Menu() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    let frame = 0;
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function update() {
      frame = 0;
      let current = "home";
      for (const [id] of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= innerHeight * .37) current = id;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = "faq";
      setActive(current);
    }
    const observer = new IntersectionObserver(items => items.forEach(item => {
      if (item.isIntersecting) { item.target.setAttribute("data-shown","true"); observer.unobserve(item.target); }
    }), {threshold:.08});
    for (const [id] of sections.slice(2)) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    update();
    window.addEventListener("scroll", queue, {passive:true});
    return () => {observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",queue)};
  },[]);
  return <nav aria-label="Page sections">{sections.map(([id,label]) =>
    <a href={"#"+id} key={id} aria-current={active === id ? "location" : undefined}>{label}</a>)}</nav>;
}

function Count({value}:{value:number}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    function tick(t:number) {
      const n = Math.min(1,Math.max(0,(t-start)/1105));
      if (el) el.textContent = Math.round(value*(1-(1-n)**3)).toLocaleString("en-US");
      if(n<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <span ref={ref}>{value.toLocaleString("en-US")}</span>;
}

// Public illustration only. Keep actual account metrics in the dashboard.
function ActivityCount({ initial, step, ticks, cycle }: { initial: number; step: number; ticks: number; cycle: number }) {
  const format = (tick: number) => (initial + (tick % cycle) * step).toLocaleString("en-US");
  return <strong>
    <span className={s.countWindow}>
      {ticks === 0 ? <Count value={initial}/> : (
        <span key={ticks} className={s.countRoll}>
          <span aria-hidden="true">{format(ticks - 1)}</span>
          <span>{format(ticks)}</span>
        </span>
      )}
    </span>
    {ticks % cycle !== 0 && <sup key={ticks} className={s.gain} aria-hidden="true">+{step}</sup>}
  </strong>;
}

function usePlayback<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let visible = false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setPlaying(visible && !document.hidden && !motion.matches);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return { ref, playing };
}

function useTilt(ref: React.RefObject<HTMLDivElement | null>, childrenOnly = false) {
  useEffect(() => {
    const grid = ref.current;
    if (!grid) return;
    const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const cleanups = Array.from(childrenOnly ? Array.from(grid.children) : [grid], (card) => {
      if (!(card instanceof HTMLElement)) return () => {};
      let frame = 0;
      function reset() {
        cancelAnimationFrame(frame);
        frame = 0;
        card.removeAttribute("data-tilting");
      }
      const move = (event: PointerEvent) => {
        if (!enabled.matches || event.pointerType !== "mouse" || event.buttons) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const box = card.getBoundingClientRect();
          const axis = (n: number) => Math.max(-1, Math.min(1, n * 2 - 1));
          const x = axis((event.clientX - box.left) / box.width);
          const y = axis((event.clientY - box.top) / box.height);
          card.style.setProperty("--pitch", -y * 4 + "deg");
          card.style.setProperty("--yaw", x * Math.min(4, 1500 / box.width) + "deg");
          card.setAttribute("data-tilting", "");
        });
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", reset);
      card.addEventListener("pointercancel", reset);
      enabled.addEventListener("change", reset);
      window.addEventListener("blur", reset);
      return () => {
        reset();
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", reset);
        card.removeEventListener("pointercancel", reset);
        enabled.removeEventListener("change", reset);
        window.removeEventListener("blur", reset);
      };
    });
    return () => cleanups.forEach(cleanup => cleanup());
  }, [ref, childrenOnly]);
}

export function LinkPreview({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref);
  return <div ref={ref} className={s.window}>{children}</div>;
}

export function ActivityGrid({ children }: { children: React.ReactNode }) {
  const [beat, setBeat] = useState(0);
  const {ref, playing} = usePlayback<HTMLDivElement>();
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setBeat(n => n + 1), 3400 / 3);
    return () => window.clearInterval(timer);
  }, [playing]);
  useTilt(ref, true);
  const ticks = Math.floor(beat / 2);
  return <div ref={ref} className={s.grid} id="shorten">
    <Pulse beat={beat} ticks={ticks}/>
    {children}
    <Chart ticks={ticks} playing={playing}/>
  </div>;
}

function Pulse({ beat, ticks }: { beat: number; ticks: number }) {
  return <div className={s.card}>
    <div className={s.line}>Links</div>
    <ActivityCount cycle={8} initial={48} step={1} ticks={Math.floor(beat / 3)}/>
    <div className={s.orbit} aria-hidden="true"><i/><Image src="/sharkvault-logo.png" width={38} height={38} alt=""/></div>
    <div className={s.line}>Total views</div>
    <ActivityCount cycle={12} initial={1284} step={3} ticks={ticks}/>
    <div className={s.track}><i/></div>
  </div>
}

const baseViews = [92,156,118,208,170,304,236];
const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
function Chart({ ticks, playing }: { ticks: number; playing: boolean }) {
  const values = baseViews.map((v, i) => i === 6 ? v + (ticks % 12) * 3 : v);
  const [day,setDay] = useState(5);
  const [hover,setHover] = useState<number|null>(null);
  useEffect(()=>{
    if(!playing || hover !== null) return;
    const timer=setInterval(()=>setDay(n=>(n+1)%7),1530);
    return ()=>clearInterval(timer);
  },[playing,hover]);
  const current=hover ?? day;
  const points=values.map((v,i)=>[10+i*40,125-v*.35]);
  const line=points.map(([x,y],i)=>i ? "C"+(x-20)+" "+points[i-1][1]+" "+(x-20)+" "+y+" "+x+" "+y : "M"+x+" "+y).join(" ");
  return <div className={s.card}>
    <div className={s.line}>Weekly views</div>
    <ActivityCount cycle={12} initial={1284} step={3} ticks={ticks}/>
    <div className={s.line}>Last 7 days</div>
    <div className={s.chart} onMouseLeave={()=>setHover(null)}>
      <span style={{left:(12+current*12.6)+"%"}}>{days[current]} · {values[current]}</span>
      <svg viewBox="0 0 260 130" width="100%" aria-hidden="true">
        <defs><linearGradient id="tide" x2="0" y2="1"><stop stopColor="#33cff9" stopOpacity=".45"/><stop offset="1" stopColor="#317eff" stopOpacity="0"/></linearGradient></defs>
        {points.map(([x,y],i)=><rect key={x} x={x-9} y={y} width={18} height={128-y} rx={6} fill={i===current?"#53caff38":"#4595ff12"}/>)}
        <path d={line+" L250 130H10Z"} fill="url(#tide)"/>
        <path d={line} pathLength="1" stroke="#58d6ff" strokeWidth="2.5" fill="none"/>
        <circle cx={points[current][0]} cy={points[current][1]} r="5" fill="white" stroke="#168fff" strokeWidth="3"/>
      </svg>
      <div className={s.days}>{days.map((d,i)=><button key={d} aria-label={d+" "+values[i]+" views"} onFocus={()=>setHover(i)} onBlur={()=>setHover(null)} onMouseEnter={()=>setHover(i)} onClick={()=>setDay(i)} aria-pressed={i===current}>{d[0]}</button>)}</div>
    </div>
  </div>
}

const steps = [
  ["Create","Paste your destination and give it a title so you can find it later.","My File","drive.google.com/file/d/…/view"],
  ["Share","Copy the short URL and share it with your audience.","Link created","sharkvault.net/a7K9pQ2"],
  ["Track","Compare daily and weekly views in your private dashboard.","Weekly views","1,284 views"],
];
export function Walkthrough(){
  const phoneRef = useRef<HTMLDivElement>(null);
  useTilt(phoneRef);
  const [step,setStep]=useState(0);
  const {ref:root, playing} = usePlayback<HTMLElement>();
  useEffect(()=>{
    if(!playing)return;
    const timer=setTimeout(()=>setStep(n=>(n+1)%3),4675);
    return ()=>clearTimeout(timer);
  },[step,playing]);
  const Icon=[Link2,Copy,ChartNoAxesCombined][step];
  return <section ref={root} id="how" className={s.pair}>
    <div className={s.copy}>
      <span className={s.tag}>How it works</span>
      <h2>{step+1}. {steps[step][0]} your link</h2>
      <p>{steps[step][1]}</p>
      <div className={s.controls}>{steps.map(([name],i)=><button key={name} aria-pressed={step===i} onClick={()=>setStep(i)}>{name}</button>)}</div>
      <div className={s.progress}>{playing && <i key={step}/>}</div>
    </div>
    <div className={s.preview+" "+s.deviceStage}>
      <div ref={phoneRef} className={s.phone} aria-hidden="true">
        <div className="flex items-center justify-between"><ArrowLeft size={16}/><Icon size={17} className="text-sky-300"/></div>
        <div key={step} className={s.screen}>
          <strong>{["New link","Link created","Weekly views"][step]}</strong>
          <p>{["Add a title and destination.","Your link is ready to share.","Last 7 days"][step]}</p>
          {step === 2 ? <>
            <strong>1,284</strong>
            <div className={s.bars}>{baseViews.map((v,i)=><i key={v} style={{height:v/3.1+"%",animationDelay:i*65+"ms"}}/>)}</div>
          </> : <>
            Title <div>{steps[0][2]}</div>
            {step ? "Short link" : "Destination URL"}
            <div>{step ? steps[1][3] : "drive.google.com/file/d/…"}</div>
          </>}
          <b><Check size={15}/>{["Link created","Link copied","Views updated"][step]}</b>
        </div>
      </div>
    </div>
  </section>
}