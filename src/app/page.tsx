import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowRight,
  Sparkles,
  Shield,
  Server,
  Lock,
  Users,
  ArrowUpRight,
  CalendarDays,
  FileCheck2,
  CheckSquare,
  CheckCircle2,
  Video,
} from "lucide-react";
import { Logo } from "@/components/logo";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      {/* Grain overlay */}
      <div className="grain pointer-events-none fixed inset-0 z-50 opacity-30" />

      {/* Top Nav */}
      <header className="fixed top-0 z-40 w-full px-4 pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-border/40 bg-background/80 glass px-6 py-3 shadow-lg backdrop-blur-md">
          <Logo size={28} />
          <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
            <Link href="#features" className="hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="#streams" className="hover:text-foreground transition-colors">
              Meeting Capture
            </Link>
            <Link href="#how-it-works" className="hover:text-foreground transition-colors">
              How it works
            </Link>
            <Link href="#enterprise" className="hover:text-foreground transition-colors">
              Enterprise
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <GithubIcon className="h-4 w-4" /> GitHub
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
              >
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden md:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground px-3 py-2 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
                >
                  Get started free <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-36 pb-20 md:pt-48 md:pb-32">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-24 -left-24 h-[500px] w-[500px] rounded-full opacity-40 blur-3xl transition-all duration-1000 animate-pulse"
            style={{
              background: "radial-gradient(closest-side, oklch(0.72 0.10 165 / 0.45), transparent)",
            }}
          />
          <div
            className="absolute top-40 -right-24 h-[580px] w-[580px] rounded-full opacity-30 blur-3xl transition-all duration-1000"
            style={{
              background: "radial-gradient(closest-side, oklch(0.52 0.11 165 / 0.35), transparent)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs">
            <span className="inline-block h-2 w-2 rounded-full bg-primary animate-ping" />
            AI-first · Team memory · Open API
          </div>
          <h1 className="mt-6 font-display text-[44px] leading-[1.05] font-semibold tracking-tight md:text-[72px]">
            <span className="block">Meeting intelligence</span>
            <span className="block">
              for teams <span className="italic text-primary">that ship</span>.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg leading-relaxed">
            MeetHack captures every conversation, extracts the decisions and action items that matter,
            and gives your team a searchable memory across every meeting — via hosted dashboard or API.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href={user ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-95 hover:shadow-lg transition-all"
            >
              {user ? "Enter Workspace" : "Get started free"} <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3.5 text-sm font-medium hover:bg-muted/80 transition-all shadow-2xs"
            >
              <GithubIcon className="h-4 w-4" /> View on GitHub
            </a>
          </div>
          <div className="mt-10 flex items-center justify-center gap-3 text-xs text-muted-foreground">
            <div className="flex -space-x-2">
              {["#c8b6a6", "#a4b494", "#7a9e7e", "#b8a99a", "#8ba888"].map((color, i) => (
                <span
                  key={i}
                  className="h-7 w-7 rounded-full border-2 border-background shadow-xs"
                  style={{ background: color }}
                />
              ))}
            </div>
            <span className="font-medium">
              Trusted by <span className="text-foreground font-semibold">2.4k+</span> engineering & product teams
            </span>
          </div>
        </div>

        {/* Mock Transcript Preview */}
        <div className="relative mx-auto mt-16 max-w-4xl px-6">
          <div className="relative">
            <div className="absolute -inset-8 rounded-[40px] bg-gradient-to-br from-primary/15 via-primary/5 to-transparent blur-3xl opacity-80" />
            <div className="relative rounded-2xl border border-border/80 bg-card/90 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-border/60 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
                  </span>
                  <span className="text-xs font-semibold tracking-wide uppercase text-foreground/90">
                    MeetHack · meeting capture
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Video className="w-3.5 h-3.5 text-primary" />
                  <span className="font-mono">Q4 Architecture & Roadmap Review · 14 min</span>
                </div>
              </div>

              <div className="mt-5 space-y-3.5 text-sm">
                {[
                  {
                    speaker: "Alice Chen (VP Eng)",
                    text: "We need to ship the new real-time webhook API before the end of Q3 so our partners can ingest meeting summaries.",
                    tag: "DECISION",
                    tagColor: "bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/30",
                  },
                  {
                    speaker: "Bob Rodriguez (Staff Architect)",
                    text: "I'll have the OpenAPI spec ready by Friday and loop in security review for the OAuth scopes.",
                    tag: "ACTION ITEM",
                    tagColor: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
                  },
                  {
                    speaker: "Carol Wu (Product Manager)",
                    text: "Let's revisit the enterprise self-hosting rollout on the next call once Docker images are verified.",
                    tag: null,
                    tagColor: "",
                  },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border/50 bg-background/80 p-4 shadow-2xs hover:border-border transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                      <span className="font-semibold text-foreground">{row.speaker}</span>
                      {row.tag && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${row.tagColor}`}
                        >
                          {row.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-foreground/90 leading-relaxed">{row.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-muted/60 px-4 py-2.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Connected · Google Meet Bot Active
                </span>
                <span className="font-mono text-foreground/70">01:13:34 PM EST</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Streams & Integrations Section */}
      <section id="streams" className="mx-auto max-w-6xl px-6 py-24">
        <div className="rounded-3xl border border-border/80 bg-card/60 p-8 md:p-14 shadow-xl relative overflow-hidden backdrop-blur-md">
          <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
            {/* Visual Diagram */}
            <div className="relative h-[340px] w-full flex items-center justify-between px-4 md:px-8">
              {/* Left Column: Meeting Platforms */}
              <div className="flex flex-col justify-between h-[260px] z-10">
                {[
                  { name: "Google Meet", color: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
                ].map((src) => (
                  <div
                    key={src.name}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 shadow-md w-40 text-xs font-semibold"
                  >
                    <div className={`h-8 w-8 rounded-xl flex items-center justify-center border ${src.color}`}>
                      <Video className="h-4 w-4" />
                    </div>
                    <span>{src.name}</span>
                  </div>
                ))}
              </div>

              {/* Connecting lines and MeetHack hub */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
              </div>
              <div className="z-20 grid h-28 w-28 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-2xl border-4 border-background animate-pulse">
                <div className="text-center">
                  <span className="font-display font-bold text-2xl tracking-tighter block">MeetHack</span>
                  <span className="text-[9px] uppercase tracking-widest opacity-80 block">Engine</span>
                </div>
              </div>

              {/* Right Column: AI Targets */}
              <div className="flex flex-col justify-between h-[260px] z-10">
                {[
                  { name: "Gemini AI", icon: Sparkles },
                ].map((tgt) => (
                  <div
                    key={tgt.name}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 shadow-md w-44 text-xs font-semibold justify-end"
                  >
                    <span>{tgt.name}</span>
                    <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                      <tgt.icon className="h-4 w-4" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section Copy */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Real-time data streaming
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight md:text-5xl">
                Feed meetings into your AI. <span className="italic text-primary">Live.</span>
              </h2>
              <p className="mt-5 text-base text-muted-foreground leading-relaxed">
                MeetHack captures Google Meet transcripts, extracts structured knowledge, and preserves it as searchable project memory.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Core Architecture</p>
          <h2 className="mt-3 font-display text-3xl font-semibold md:text-5xl tracking-tight">
            Everything your team needs to <span className="italic text-primary">never forget.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Card 1 */}
          <div className="rounded-3xl border border-border bg-card/80 p-7 shadow-lg flex flex-col justify-between hover:border-border/80 transition-all">
            <div>
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <CalendarDays className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-semibold">Pre-Meeting Briefs</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                AI generates concise briefing packs automatically before you dial in, pulling historical decisions, open risks, and agenda items.
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-border/60 bg-background/90 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-border/50 font-medium">
                <span className="text-muted-foreground">Agenda Item</span>
                <span className="text-primary font-semibold">Ready · 4 topics</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Past Context</span>
                <span>8 decisions linked</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Open Tasks</span>
                <span className="text-amber-500 font-medium">3 requiring review</span>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-3xl border border-border bg-card/80 p-7 shadow-lg flex flex-col justify-between hover:border-border/80 transition-all">
            <div>
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-semibold">Instant Post-Meeting Memory</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                The second your call ends, MeetHack generates structured executive summaries, decision logs, and key highlights.
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-border/60 bg-background/90 p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-foreground font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Executive Summary Extracted</span>
              </div>
              <div className="flex items-center gap-2 text-foreground font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>4 Strategic Decisions Tagged</span>
              </div>
              <div className="flex items-center gap-2 text-foreground font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Audio Vectorized & Indexed</span>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="rounded-3xl border border-border bg-card/80 p-7 shadow-lg flex flex-col justify-between hover:border-border/80 transition-all">
            <div>
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <CheckSquare className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-semibold">Autonomous Task Extraction</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Action items are automatically assigned to project members with priority levels and due dates parsed from natural speech.
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-border/60 bg-background/90 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-muted/60 p-2 font-medium">
                <span className="truncate max-w-[120px]">Ship API v2</span>
                <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] text-rose-500 font-bold">HIGH</span>
                <span className="text-muted-foreground">Bob · Fri</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-muted/60 p-2 font-medium">
                <span className="truncate max-w-[120px]">Security Review</span>
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-500 font-bold">MED</span>
                <span className="text-muted-foreground">Alice · Mon</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-semibold md:text-5xl">
            Zero setup. <span className="italic text-primary">Continuous memory.</span>
          </h2>
        </div>
        <div className="mt-14 relative">
          <div className="absolute left-0 right-0 top-6 h-px bg-border hidden md:block" />
          <ol className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              { t: "1. Connect", d: "Link your Google Workspace and calendar." },
              { t: "2. Capture", d: "MeetHack imports your transcript or captures an eligible Google Meet session." },
              { t: "3. Extract", d: "LLM agents parse transcripts into tasks, risks, and strategic decisions." },
              { t: "4. Retrieve", d: "Ask questions across your entire company memory via chat or REST API." },
            ].map((step, i) => (
              <li key={i} className="relative">
                <div className="relative grid h-12 w-12 place-items-center rounded-full border-2 border-primary bg-background font-display text-base font-bold text-primary shadow-sm">
                  {i + 1}
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold">{step.t.split(". ")[1]}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground max-w-[220px] leading-relaxed">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Enterprise Section */}
      <section id="enterprise" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl border border-border bg-card p-10 md:p-16 shadow-xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Enterprise Ready</p>
            <h2 className="mt-3 font-display text-3xl font-semibold md:text-5xl">
              Meeting intelligence you <span className="italic text-primary">control completely.</span>
            </h2>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed">
              Self-hostable, auditable, and built for privacy-first teams. Meeting data never has to leave your virtual private network or cloud bucket.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Server,
                title: "Self-hosted Deployment",
                desc: "Run via Docker, Kubernetes, or bare metal — inside AWS, GCP, or on-prem environments.",
              },
              {
                icon: Shield,
                title: "Data Sovereignty",
                desc: "GDPR, SOC2, and HIPAA-ready architecture. Your recordings and vector indexes stay in your perimeter.",
              },
              {
                icon: Lock,
                title: "Auditable & Open",
                desc: "Every AI decision is fully traceable to exact timestamped transcript segments and speaker IDs.",
              },
            ].map((col, i) => (
              <div key={i} className="rounded-2xl border border-border/80 bg-background/90 p-7 shadow-xs">
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <col.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold">{col.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{col.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="rounded-3xl border border-border bg-gradient-to-b from-card to-background p-12 md:p-20 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-[300px] w-[600px] rounded-full bg-primary/15 blur-3xl pointer-events-none" />
          <h2 className="mx-auto max-w-3xl font-display text-3xl font-semibold md:text-5xl tracking-tight">
            Start building your organization&apos;s <span className="text-primary italic">permanent memory.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground leading-relaxed">
            Begin with your next meeting. MeetHack ingests, understands, and remembers — so your team compounds what it knows.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href={user ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-sm font-semibold text-primary-foreground shadow-lg hover:opacity-95 transition-all"
            >
              {user ? "Go to Dashboard" : "Create Free Workspace"} <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-8 py-4 text-sm font-medium hover:bg-muted/80 transition-all shadow-xs"
            >
              Sign in to account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-card/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-6 py-16 md:grid-cols-5">
          <div className="col-span-2 space-y-4">
            <Logo size={26} />
            <p className="max-w-xs text-xs text-muted-foreground leading-relaxed">
              The AI memory layer for organizations. Built for engineering and product teams who ship fast — and want zero knowledge loss.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>All systems operational</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">Product</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
              </li>
              <li>
                <Link href="#streams" className="hover:text-foreground transition-colors">Meeting Capture</Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground transition-colors">Get Started Free</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">Sign In</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">Solutions</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="#enterprise" className="hover:text-foreground transition-colors">Enterprise Self-Host</Link>
              </li>
              <li>
                <Link href="#how-it-works" className="hover:text-foreground transition-colors">How it works</Link>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">API Documentation</a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">Security & Privacy</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">Developers</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors inline-flex items-center gap-1">
                  GitHub Repository <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">OpenAPI Spec</a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">Webhook Guides</a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">Changelog</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border/40">
          <div className="mx-auto flex max-w-6xl flex-col md:flex-row items-center justify-between gap-4 px-6 py-6 text-xs text-muted-foreground">
            <span>© 2026 MeetHack. All rights reserved.</span>
            <span className="flex items-center gap-1.5 font-medium">
              <Users className="h-3.5 w-3.5 text-primary" /> Built for teams that remember everything.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
