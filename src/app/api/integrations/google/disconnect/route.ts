import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const orgId = formData.get('orgId') as string

    if (!orgId) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=missing_org`)
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login`)
    }

    // Verify user has access to this org
    const { data: membership } = await supabase
      .from('memberships')
      .select('id')
      .eq('user_id', user.id)
      .eq('organization_id', orgId)
      .single()

    if (!membership) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=unauthorized`)
    }

    // Delete the integration bypassing RLS since we manually verified access
    const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
    const serviceRoleClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error } = await serviceRoleClient
      .from('organization_integrations')
      .delete()
      .eq('organization_id', orgId)
      .eq('provider', 'google')

    if (error) {
      console.error('Error disconnecting Google:', error)
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=disconnect_failed`)
    }

    revalidatePath('/settings/integrations')
    revalidatePath('/(dashboard)/settings/integrations', 'page')

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?success=disconnected`, {
      status: 303 // Use 303 See Other to ensure GET on redirect
    })

  } catch (error) {
    console.error('Disconnect API Error:', error)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings/integrations?error=internal_server_error`)
  }
}
