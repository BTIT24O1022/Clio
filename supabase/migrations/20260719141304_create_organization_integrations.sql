create table public.organization_integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade not null,
  provider text not null,
  access_token text not null,
  refresh_token text,
  expires_at timestamp with time zone,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  unique(organization_id, provider)
);

-- Enable RLS
alter table public.organization_integrations enable row level security;

-- Policies
create policy "Users can view integrations for their organizations"
  on public.organization_integrations for select
  using (
    organization_id in (
      select organization_id from public.memberships where user_id = auth.uid()
    )
  );

create policy "Admins can manage integrations for their organizations"
  on public.organization_integrations for all
  using (
    organization_id in (
      select organization_id from public.memberships where user_id = auth.uid() and role = 'ADMIN'
    )
  )
  with check (
    organization_id in (
      select organization_id from public.memberships where user_id = auth.uid() and role = 'ADMIN'
    )
  );

-- Trigger for updated_at
create trigger set_organization_integrations_updated_at
  before update on public.organization_integrations
  for each row
  execute function public.handle_updated_at();
