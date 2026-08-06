'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Logo } from '@/components/logo'
import { signup } from '../login/actions'

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    
    const result = await signup(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-background">
      {/* Left Column: Registration Form */}
      <div className="flex items-center justify-center p-6 sm:p-12 order-2 lg:order-1 relative z-10">
        <form
          action={handleSubmit}
          className="w-full max-w-sm space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500"
        >
          <div className="lg:hidden mb-8">
            <Logo />
          </div>

          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Create your account
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Start building your organization&apos;s memory in minutes. Free for teams up to 10.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-xs font-medium text-destructive flex items-center gap-2 animate-in fade-in duration-200">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="fullName" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                placeholder="Aarav Sharma"
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-2xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Work Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="aarav@northwind.co"
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-2xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="orgName" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Organization Name
              </label>
              <input
                id="orgName"
                name="orgName"
                type="text"
                required
                placeholder="Northwind Labs"
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-2xs font-medium"
              />
            </div>

            <div>
              <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-2xs font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-sm font-semibold text-background shadow-md hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating workspace...</span>
              </>
            ) : (
              <>
                <span>Create account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-center text-xs text-muted-foreground pt-2">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>

      {/* Right Column: Brand Banner & Feature Highlights */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-muted grain overflow-hidden order-1 lg:order-2 border-l border-border/50">
        <div className="relative z-10">
          <Logo />
        </div>

        <div className="max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/80 mb-2">Get started</p>
          <h1 className="font-heading text-4xl font-semibold leading-tight text-foreground tracking-tight">
            Ten minutes to a memory that lasts forever.
          </h1>
          <ul className="mt-6 space-y-3 text-sm font-medium text-muted-foreground">
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Import your first meeting recording or transcript</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Invite your team to collaborate on decisions & action items</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Ask the AI Chief of Staff your first strategic question</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-muted-foreground relative z-10">&copy; 2026 Clio Inc. All rights reserved.</p>

        {/* Ambient Glow */}
        <div 
          className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(closest-side, oklch(0.75 0.12 55 / 0.55), transparent)" }} 
        />
      </div>
    </div>
  )
}
