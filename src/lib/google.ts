import { SupabaseClient } from '@supabase/supabase-js'

export async function getValidGoogleToken(supabase: SupabaseClient, orgId: string): Promise<string | null> {
  try {
    const { data: integration, error } = await supabase
      .from('organization_integrations')
      .select('*')
      .eq('organization_id', orgId)
      .eq('provider', 'google')
      .maybeSingle()

    if (error || !integration || !integration.access_token) {
      return null
    }

    const expiresAt = integration.expires_at ? new Date(integration.expires_at).getTime() : 0
    const now = Date.now()

    // If token expires in less than 5 minutes, refresh it!
    if (expiresAt > 0 && expiresAt < now + 5 * 60 * 1000 && integration.refresh_token) {
      const clientId = process.env.GOOGLE_CLIENT_ID
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET

      if (clientId && clientSecret) {
        try {
          const res = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              client_id: clientId,
              client_secret: clientSecret,
              refresh_token: integration.refresh_token,
              grant_type: 'refresh_token'
            })
          })

          const tokenData = await res.json()
          if (res.ok && tokenData.access_token) {
            const newExpiresAt = new Date(Date.now() + (tokenData.expires_in || 3600) * 1000).toISOString()
            
            await supabase
              .from('organization_integrations')
              .update({
                access_token: tokenData.access_token,
                expires_at: newExpiresAt
              })
              .eq('organization_id', orgId)
              .eq('provider', 'google')

            return tokenData.access_token
          } else {
            console.error('Failed to refresh Google token:', tokenData)
          }
        } catch (refreshErr) {
          console.error('Error refreshing Google token:', refreshErr)
        }
      }
    }

    return integration.access_token
  } catch (err) {
    console.error('Error in getValidGoogleToken:', err)
    return null
  }
}

export async function updateGCalEventDescription(
  supabase: SupabaseClient, 
  orgId: string, 
  calendarEventId: string, 
  newDescription: string,
  newSummary?: string
) {
  try {
    const token = await getValidGoogleToken(supabase, orgId)
    if (!token || !calendarEventId) return false

    // First patch the event
    const payload: any = { description: newDescription }
    if (newSummary) payload.summary = newSummary

    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${calendarEventId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      const err = await res.json()
      console.error('Failed to update Google Calendar event:', err)
      return false
    }
    return true
  } catch (err) {
    console.error('Error updating Google Calendar event:', err)
    return false
  }
}
