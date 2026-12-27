import { PointerGlow } from "@/components/shared/pointer-glow";
import { AuthHashErrorHandler } from "@/components/auth/auth-hash-error-handler";
import { LandingAuthNav } from "@/components/auth/landing-auth-nav";
import { Logo } from "@/components/shared/logo";
import { JsonLd } from "@/components/shared/json-ld";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-[#050b16] px-5 py-12 text-center text-white">
      <PointerGlow />
      <AuthHashErrorHandler />
      <JsonLd />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#102952,transparent_65%)]" />
      <section className="relative flex flex-col items-center">
        <Logo />
        <h1 className="mt-8 text-[clamp(2.7rem,7vw,6rem)] leading-[1.06] font-semibold tracking-[-0.06em]">
          Short links.{" "}
          <span className="inline-block bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">Clear insights.</span>
        </h1>
        <div className="mt-9 [&_a]:h-12 [&_a]:rounded-full [&_a]:px-9 [&_a]:text-base [&_a]:shadow-[0_0_30px_#2563eb55]">
          <LandingAuthNav variant="desktop" />
        </div>
      </section>
    </main>
  );
}
