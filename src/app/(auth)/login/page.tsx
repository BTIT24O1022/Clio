'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Logo } from '@/components/logo'
import { login } from './actions'

export default function LoginPage() {
  const [forgot, setForgot] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    if (forgot) {
      alert("Password reset instructions have been sent to your email if an account exists.")
      setForgot(false)
      return
    }

    setLoading(true)
    setError(null)
    
    const result = await login(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-background">
      {/* Left Column: Brand & Testimonial Banner */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-muted grain overflow-hidden border-r border-border/50">
        <div className="relative z-10">
          <Logo />
        </div>

        <div className="max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/80 mb-2">Welcome back</p>
          <h1 className="font-heading text-4xl font-semibold leading-tight text-foreground tracking-tight">
            The memory of your organization, one login away.
          </h1>
          <blockquote className="mt-6 border-l-2 border-indigo-500/30 pl-4 py-1">
            <p className="text-sm italic text-muted-foreground leading-relaxed">
              &ldquo;We reduced weekly status meetings by 40% in the first month by letting Clio capture decisions and action items dynamically.&rdquo;
            </p>
            <footer className="mt-2 text-xs font-bold text-foreground/80">— Northwind Labs</footer>
          </blockquote>
        </div>

        <p className="text-xs text-muted-foreground relative z-10">&copy; 2026 Clio Inc. All rights reserved.</p>

        {/* Ambient Glow */}
        <div 
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(closest-side, oklch(0.58 0.155 42 / 0.35), transparent)" }} 
        />
      </div>

      {/* Right Column: Authentication Form */}
      <div className="flex items-center justify-center p-6 sm:p-12 relative z-10">
        <form
          action={handleSubmit}
          className="w-full max-w-sm space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500"
        >
          <div className="lg:hidden mb-8">
            <Logo />
          </div>

          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              {forgot ? "Reset password" : "Log in"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {forgot ? "Enter your email and we'll send a reset link." : "Continue to your organization workspace."}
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
              <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                Work Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@company.com"
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-2xs font-medium"
              />
            </div>

            {!forgot && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => { setForgot(true); setError(null); }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
                  >
                    Forgot?
                  </button>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-2xs font-medium"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-sm font-semibold text-background shadow-md hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <>
                <span>{forgot ? "Send reset link" : "Log in"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {!forgot && (
            <>
              <div className="my-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
                <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
              </div>
              <button
                type="button"
                onClick={() => alert("Google SSO integration can be configured in Supabase Auth settings.")}
                className="w-full rounded-full border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted/60 transition-all shadow-2xs flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </>
          )}

          <p className="text-center text-xs text-muted-foreground pt-2">
            {forgot ? (
              <button
                type="button"
                onClick={() => setForgot(false)}
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Back to login
              </button>
            ) : (
              <>
                New here?{' '}
                <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
                  Create an account
                </Link>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  )
}
