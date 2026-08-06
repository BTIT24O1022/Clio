import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get('next') ?? '/organizations/new' // Default redirect after login if they don't have an org

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Check if user has an organization
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
         const { data: memberships } = await supabase
           .from('memberships')
           .select('organization_id')
           .eq('user_id', user.id)
           .limit(1)
           
         if (memberships && memberships.length > 0) {
           return NextResponse.redirect(`${origin}/`) // Redirect to dashboard
         }
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/login?error=Auth_failed`)
}
