import { ShortenWidget } from "@/components/links/shorten-widget";
import { PointerGlow } from "@/components/shared/pointer-glow";
import { AuthHashErrorHandler } from "@/components/auth/auth-hash-error-handler";
import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth/session";
import { LinkButton } from "@/components/shared/link-button";
import { Logo } from "@/components/shared/logo";
import { JsonLd } from "@/components/shared/json-ld";

import { ArrowDown, ArrowUp, Layers, Plus } from "lucide-react";
import { Menu, Pulse, Chart, Walkthrough } from "@/components/landing/vault-motion";
import s from "./vault.module.css";

export const dynamic = "force-dynamic";

async function AccountButton() {
  const session = await getSessionUser(false);
  return <LinkButton href={session ? "/dashboard" : "/login"} className="btn-brand glow-btn rounded-full px-5">
    {session ? "Dashboard" : "Log in"}
  </LinkButton>;
}

const questions = [
  ["Who can create links?", "Only the SharkVault owner can create and manage links. Visitors can open shared links without an account."],
  ["Where does a short link take me?", "The preview shows the destination. When the countdown ends, select Continue to visit it."],
  ["Can I change a destination?", "Yes. In Links, choose Edit, update the destination and save. The address you already shared stays the same."],
  ["Are these my real view counts?", "The homepage uses example numbers. Your actual views are available only in your dashboard."],
];

export default function HomePage() {
  return <main className={s.canvas} id="home">
    <PointerGlow />
    <AuthHashErrorHandler />
    <JsonLd />
    <header className={s.header}>
      <Logo />
      <Menu />
      <div className="justify-self-end"><Suspense fallback={<div className="h-10 w-24"/>}><AccountButton /></Suspense></div>
    </header>
    <section className={s.hero}>
      <div className={s.intro}>
        <span className={s.tag}><Layers size={15}/> Link management for creators</span>
        <h1>Link <span>Shortener</span></h1>
        <p>Share a clean URL in your videos, posts, and chats.<br/>See which links people open.</p>
      </div>
      <div className={s.grid} id="shorten">
        <Pulse />
        <div className={s.form}><ShortenWidget focusOnEmpty /></div>
        <Chart />
      </div>
      <a href="#about" className={s.down} aria-label="About SharkVault"><ArrowDown size={19}/></a>
    </section>
    <div className={s.lower}>
      <section id="about" className={s.pair}>
        <div className={s.copy}>
          <span className={s.tag}>About</span>
          <h2>What is SharkVault?</h2>
          <p>SharkVault turns long addresses into short links you can reuse. If you move a file or update a download, change the destination once. Your old posts still point to the right place.</p>
          <a className={s.cta} href="#shorten">Shorten a link <ArrowUp size={16}/></a>
        </div>
        <div className={s.preview} aria-label="Example link preview">
          <div className={s.window}>
            <div className="flex items-center gap-2 border-b border-white/10 pb-4 text-xs text-slate-300">
              <i/><i/><i/><span className="ml-2">sharkvault.net / links</span>
            </div>
            <strong className="mt-6 block">Creator guide</strong>
            <div className={s.typing}>example.com/resources/guide.pdf</div>
            <ArrowDown className="my-4 text-sky-300" size={18}/>
            <div className={s.short}>sharkvault.net/a7K9pQ2</div>
          </div>
        </div>
      </section>
      <Walkthrough />
      <section id="faq" className={s.pair}>
        <div className={s.copy}><span className={s.tag}>FAQ</span><h2>Quick answers</h2></div>
        <div className={s.questions}>{questions.map(([q,a]) => <details key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}</div>
      </section>
      <a href="#home" className={s.down} aria-label="Back to top"><ArrowUp size={19}/></a>
    </div>
  </main>;
}
