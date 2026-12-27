import { ArrowRight, Check, Link2, MousePointer2, Sparkles } from "lucide-react";
import styles from "./link-demo.module.css";

export function LinkDemo() {
  return (
    <figure aria-label="Demo of a long URL becoming a SharkVault short link"
      className="glow-card pointer-events-none mt-12 w-full max-w-4xl select-none p-5 text-left sm:p-8">
      <figcaption className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-400/15 text-blue-400">
          <Sparkles size={20} />
        </span>
        <span>
          <span className="block text-lg font-semibold">Shorten a link</span>
          <span className="text-sm text-slate-400">Paste a long URL to get a short link.</span>
        </span>
        <span className="ml-auto rounded-full border border-blue-400/20 px-2 py-1 text-xs text-blue-300">Demo</span>
      </figcaption>
      <div aria-hidden="true" className="relative mt-6 flex flex-col gap-3 sm:flex-row">
        <div className={styles.field + " relative flex h-12 min-w-0 items-center gap-3 rounded-xl border border-blue-500/25 bg-[#091324] px-3 sm:flex-1"}>
          <Link2 className="size-4 shrink-0 text-blue-400" />
          <div className="relative min-w-0 flex-1 overflow-hidden whitespace-nowrap text-sm">
            <span className={styles.hint}>Paste your link here</span>
            <span className={styles.typed}>example.com/videos/summer-highlights</span>
            <span className={styles.result}>sharkvault.net/a7K9pQ2</span>
          </div>
        </div>
        <div className={styles.action + " glow-btn btn-brand relative grid h-12 w-full place-items-center rounded-xl text-sm font-semibold sm:w-36"}>
          <span className={styles.label}>Shorten <ArrowRight size={16}/></span>
          <span className={styles.done}>Done <Check size={16}/></span>
        </div>
        <MousePointer2 className={styles.cursor} size={25} fill="white" stroke="#10254a" strokeWidth={1.5}/>
      </div>
    </figure>
  );
}
