-- Create tables for the ezminutes application

-- Users table (extends Supabase auth.users)
create table if not exists public.users (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  avatar_url text,
  website text,
  created_at timestamp with time zone default now() not null,
  
  constraint username_length check (char_length(username) >= 3)
);

-- Meetings table
create table if not exists public.meetings (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now() not null,
  title text not null,
  description text,
  start_time timestamp with time zone,
  end_time timestamp with time zone,
  owner_id uuid references public.users on delete cascade not null,
  transcript_url text,
  recording_url text,
  status text default 'scheduled' check (status in ('scheduled', 'in_progress', 'completed', 'cancelled'))
);

-- Meeting participants table
create table if not exists public.meeting_participants (
  id uuid default gen_random_uuid() primary key,
  meeting_id uuid references public.meetings on delete cascade not null,
  user_id uuid references public.users on delete cascade,
  email text, -- For non-users
  role text default 'participant' check (role in ('organizer', 'participant', 'observer')),
  joined_at timestamp with time zone,
  left_at timestamp with time zone
);

-- Meeting minutes table
create table if not exists public.meeting_minutes (
  id uuid default gen_random_uuid() primary key,
  meeting_id uuid references public.meetings on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  content text,
  summary text,
  action_items jsonb,
  status text default 'draft' check (status in ('draft', 'review', 'approved', 'published'))
);

-- RLS (Row Level Security) policies
alter table public.users enable row level security;
alter table public.meetings enable row level security;
alter table public.meeting_participants enable row level security;
alter table public.meeting_minutes enable row level security;

-- Users can view and update their own profile
create policy "Users can view their own profile" on public.users
  for select using (auth.uid() = id);

create policy "Users can update their own profile" on public.users
  for update using (auth.uid() = id);

-- Users can view meetings they own or are participants in
create policy "Users can view their meetings" on public.meetings
  for select using (
    auth.uid() = owner_id or
    id in (
      select meeting_id from public.meeting_participants
      where user_id = auth.uid()
    )
  );

-- Users can create meetings
create policy "Users can create meetings" on public.meetings
  for insert with check (auth.uid() = owner_id);

-- Users can update meetings they own
create policy "Users can update their meetings" on public.meetings
  for update using (auth.uid() = owner_id);

-- Users can view meeting participants for meetings they can access
create policy "Users can view meeting participants" on public.meeting_participants
  for select using (
    meeting_id in (
      select id from public.meetings
      where owner_id = auth.uid() or
      id in (
        select meeting_id from public.meeting_participants
        where user_id = auth.uid()
      )
    )
  );

-- Users can view meeting minutes for meetings they can access
create policy "Users can view meeting minutes" on public.meeting_minutes
  for select using (
    meeting_id in (
      select id from public.meetings
      where owner_id = auth.uid() or
      id in (
        select meeting_id from public.meeting_participants
        where user_id = auth.uid()
      )
    )
  );

-- Storage bucket for meeting recordings and transcripts
insert into storage.buckets (id, name, public)
  values ('meeting_recordings', 'meeting_recordings', false);

-- RLS for storage
create policy "Users can upload meeting recordings" on storage.objects
  for insert with check (
    bucket_id = 'meeting_recordings' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view their own meeting recordings" on storage.objects
  for select using (
    bucket_id = 'meeting_recordings' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own meeting recordings" on storage.objects
  for delete using (
    bucket_id = 'meeting_recordings' and
    auth.uid()::text = (storage.foldername(name))[1]
  );