import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const orgId = searchParams.get('state') // We passed orgId as state
    const errorParam = searchParams.get('error')

    if (errorParam) {
      console.error('Google OAuth Error:', errorParam)
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=${errorParam}`)
    }

    if (!code || !orgId) {
      return NextResponse.json({ error: 'Missing code or state' }, { status: 400 })
    }

    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/google/callback`

    if (!clientId || !clientSecret) {
      return NextResponse.json({ error: 'Google OAuth credentials not configured' }, { status: 500 })
    }

    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    })

    const tokenData = await tokenResponse.json()

    if (!tokenResponse.ok) {
      console.error('Token Exchange Error:', tokenData)
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=token_exchange_failed`)
    }

    const { access_token, refresh_token, expires_in } = tokenData

    // Get user info to store email in metadata
    const userinfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` }
    })
    const userinfo = await userinfoResponse.json()

    // Calculate expiry date
    const expiresAt = new Date(Date.now() + expires_in * 1000).toISOString()

    // Save to Supabase using service role key (since cookies might not be present in callback)
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error: upsertError } = await supabaseAdmin
      .from('organization_integrations')
      .upsert({
        organization_id: orgId,
        provider: 'google',
        access_token,
        refresh_token: refresh_token || undefined, // If user didn't consent to offline again, we might not get a new refresh token. Only update if present.
        expires_at: expiresAt,
        metadata: {
          email: userinfo.email,
          name: userinfo.name,
          picture: userinfo.picture
        }
      }, {
        onConflict: 'organization_id, provider'
      })

    if (upsertError) {
      console.error('Supabase Upsert Error:', upsertError)
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=db_error`)
    }

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?success=google_connected`)

  } catch (error) {
    console.error('Callback API Error:', error)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=internal_server_error`)
  }
}
