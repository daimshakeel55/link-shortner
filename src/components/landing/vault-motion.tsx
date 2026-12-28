"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Link2, Copy, ChartNoAxesCombined } from "lucide-react";
import s from "@/app/vault.module.css";

const sections = [["home","Home"],["shorten","Shorten"],["about","About"],["how","How it works"],["faq","FAQ"]];
export function Menu() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    function update() {
      let current = "home";
      for (const [id] of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= innerHeight * .37) current = id;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = "faq";
      setActive(current);
    }
    const observer = new IntersectionObserver(items => items.forEach(item => {
      if (item.isIntersecting) item.target.setAttribute("data-shown","true");
    }), {threshold:.08});
    for (const [id] of sections.slice(2)) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    update();
    window.addEventListener("scroll", update, {passive:true});
    return () => {observer.disconnect();window.removeEventListener("scroll",update)};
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
      const n = Math.min(1,Math.max(0,(t-start)/1300));
      if (el) el.textContent = Math.round(value*(1-(1-n)**3)).toLocaleString("en-US");
      if(n<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <span ref={ref}>{value.toLocaleString("en-US")}</span>;
}

export function Pulse() {
  return <div className={s.card}>
    <div className={s.line}>Links <small>Example</small></div>
    <strong><Count value={48}/></strong>
    <div className={s.orbit} aria-hidden="true"><i/><Image src="/sharkvault-logo.png" width={38} height={38} alt=""/></div>
    <div className={s.line}>Total views</div>
    <strong><Count value={1284}/></strong>
    <div className={s.track}><i/></div>
  </div>
}

const values = [92,156,118,208,170,304,236];
const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export function Chart() {
  const [day,setDay] = useState(5);
  const [hover,setHover] = useState<number|null>(null);
  useEffect(()=>{
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer=setInterval(()=>setDay(n=>(n+1)%7),1800);
    return ()=>clearInterval(timer);
  },[]);
  const current=hover ?? day;
  const points=values.map((v,i)=>[10+i*40,125-v*.35]);
  const line=points.map(([x,y],i)=>i ? "C"+(x-20)+" "+points[i-1][1]+" "+(x-20)+" "+y+" "+x+" "+y : "M"+x+" "+y).join(" ");
  return <div className={s.card}>
    <div className={s.line}>Weekly views <small>Example</small></div>
    <strong><Count value={1284}/></strong>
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
  ["Create","Paste your destination and give it a title so you can find it later.","Creator guide","example.com/resources/guide.pdf"],
  ["Share","Copy the short URL and share it with your audience.","Link created","sharkvault.net/a7K9pQ2"],
  ["Track","Compare daily and weekly views in your private dashboard.","Weekly views","1,284 views"],
];
export function Walkthrough(){
  const [step,setStep]=useState(0);
  const [playing,setPlaying]=useState(false);
  const root=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setPlaying(true);observer.disconnect()}});
    observer.observe(root.current);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!playing)return;
    const timer=setTimeout(()=>setStep(n=>(n+1)%3),5500);
    return ()=>clearTimeout(timer);
  },[step,playing]);
  const Icon=[Link2,Copy,ChartNoAxesCombined][step];
  return <section ref={root} id="how" className={s.pair}>
    <div className={s.copy}>
      <span className={s.tag}>How it works</span>
      <h2>{step+1}. {steps[step][0]} your link</h2>
      <p>{steps[step][1]}</p>
      <div className={s.controls}>{steps.map(([name],i)=><button key={name} aria-pressed={step===i} onClick={()=>{setPlaying(false);setStep(i)}}>{name}</button>)}
      <button aria-label={playing?"Pause steps":"Play steps"} onClick={()=>setPlaying(!playing)}>{playing?<Pause size={15}/>:<Play size={15}/>}</button></div>
      <div className={s.progress}>{playing && <i key={step}/>}</div>
    </div>
    <div className={s.preview}><div key={step} className={s.phone}>
      <Icon size={36} className="text-sky-300"/><strong>{steps[step][2]}</strong>
      <div className={s.short}>{steps[step][3]}</div>
    </div></div>
  </section>
}