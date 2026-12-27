import Link from "next/link";
import { ArrowRight, ArrowDown, Link2, LockKeyhole, ChartNoAxesCombined } from "lucide-react";
import { PointerGlow } from "@/components/shared/pointer-glow";
import { AuthHashErrorHandler } from "@/components/auth/auth-hash-error-handler";
import { LandingAuthNav } from "@/components/auth/landing-auth-nav";
import { Logo } from "@/components/shared/logo";
import { JsonLd } from "@/components/shared/json-ld";

export const dynamic = "force-dynamic";

const panel = "min-w-0 rounded-[1.75rem] border border-white/10 bg-[#091426]/90 p-6 shadow-[inset_0_0_0_5px_#ffffff04] xl:p-8";
const pill = "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:border-blue-400/50 hover:bg-blue-400/10";

export default function HomePage() {
  return (
    <main id="home" className="min-h-svh bg-gradient-to-br from-[#174775] via-[#070d19] to-[#103e68] p-1.5 text-white sm:p-3">
      <PointerGlow />
      <AuthHashErrorHandler />
      <JsonLd />
      <div className="flex min-h-[calc(100svh-24px)] flex-col rounded-[2rem] border border-white/10 bg-[radial-gradient(ellipse_at_15%_0%,#0d2a48,transparent_50%),radial-gradient(ellipse_at_75%_100%,#092858,transparent_55%)] bg-[#050b16]">
        <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-4 py-5 sm:px-9">
          <Logo />
          <nav aria-label="Homepage" className="hidden gap-2 sm:flex">
            <a className={pill} href="#home">Home</a>
            <a className={pill} href="#how-it-works">How it works</a>
          </nav>
          <div className="flex justify-end sm:min-w-36 [&_a]:rounded-full [&_a]:px-5">
            <LandingAuthNav variant="desktop" />
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-4 pb-7 sm:px-9 lg:px-12 lg:pb-12">
          <section className="py-12 text-center lg:py-[clamp(3rem,8vh,7rem)]">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/5 px-3 py-1.5 text-xs font-medium text-sky-100">
              <LockKeyhole className="size-3.5 text-sky-300" /> Invite only
            </span>
            <h1 className="mt-6 text-[clamp(2.8rem,7.2vw,6.75rem)] leading-[1.04] font-semibold tracking-[-0.065em]">
              Short links. <span className="inline-block bg-gradient-to-r from-blue-500 to-cyan-300 bg-clip-text text-transparent">Clear insights.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-slate-300 sm:text-lg">
              Share one short link, see how many views it gets, and change where it leads anytime.
            </p>
          </section>

          <section id="how-it-works" aria-label="How it works" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.65fr_1fr]">
            <article className={panel + " flex flex-col justify-between gap-5"}>
              <div className="flex items-center justify-between text-sm text-slate-300">
                Example link <Link2 className="size-5 text-sky-300" />
              </div>
              <div className="break-all rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-relaxed text-slate-400">
                example.com/resources/downloads/creator-guide.pdf
              </div>
              <ArrowDown className="mx-auto size-5 text-blue-400" />
              <div className="rounded-2xl border border-blue-400/25 bg-blue-400/10 px-2 py-4 text-center font-semibold text-sky-200">
                sharkvault.net/a7K9pQ2
              </div>
            </article>

            <article className="order-first flex flex-col items-start rounded-[1.75rem] border border-sky-200/25 bg-gradient-to-br from-[#296adc] via-[#1448a6] to-[#0b2863] p-7 shadow-[0_16px_65px_#1568ff22] sm:col-span-2 lg:order-none lg:col-span-1 xl:p-9">
              <div className="flex items-center gap-2 text-sm font-medium text-blue-100"><Link2 className="size-4" /> How it works</div>
              <h2 className="mt-5 text-3xl font-semibold tracking-tight xl:text-4xl">Paste a URL. Share the short link.</h2>
              <p className="mt-4 mb-8 max-w-md leading-relaxed text-blue-50">Copy your new link into a video description, a bio, or a Discord message. Check your dashboard to see the views come in.</p>
              <Link href="/dashboard" className="mt-auto inline-flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-semibold text-blue-950 transition hover:bg-blue-100">
                Go to dashboard <ArrowRight className="size-4" />
              </Link>
            </article>

            <article className={panel + " flex flex-col"}>
              <div className="flex items-center justify-between text-sm text-slate-300">Example views <ChartNoAxesCombined className="size-5 text-sky-300" /></div>
              <p className="mt-5 text-4xl font-semibold tracking-tight">1,284</p>
              <p className="mt-1 mb-6 text-sm text-slate-400">Last 7 days</p>
              <svg viewBox="0 0 240 100" className="mt-auto w-full" aria-hidden="true">
                <defs><linearGradient id="fillViews" x2="0" y2="1"><stop stopColor="#38bdf8" stopOpacity=".42"/><stop offset="1" stopColor="#2563eb" stopOpacity=".02"/></linearGradient></defs>
                <path d="M0 25H240M0 55H240M0 85H240" stroke="#ffffff14" strokeDasharray="3 5"/>
                <path d="M0 80 Q24 50 40 56 T80 68 C95 68 105 30 120 30 S145 51 160 51 S184 12 200 12 S224 31 240 24 V100 H0Z" fill="url(#fillViews)"/>
                <path d="M0 80 Q24 50 40 56 T80 68 C95 68 105 30 120 30 S145 51 160 51 S184 12 200 12 S224 31 240 24" stroke="#56caff" strokeWidth="2.5" fill="none"/>
                <circle cx="200" cy="12" r="4" fill="#7dd3fc" stroke="#082144" strokeWidth="2"/>
              </svg>
              <div className="mt-2 flex justify-between text-xs text-slate-400">{["M","T","W","T","F","S","S"].map((day,i) => <span key={i}>{day}</span>)}</div>
            </article>
          </section>
        </div>
      </div>
    </main>
  );
}
