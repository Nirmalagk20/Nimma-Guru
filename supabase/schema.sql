-- Nimma Guru — Supabase schema
-- Paste this whole file into Supabase Studio → SQL editor → "Run"
-- Order matters: extensions → tables → policies → triggers → seed (optional).

-- =========================================================
-- 1. Extensions
-- =========================================================
create extension if not exists "uuid-ossp";

-- =========================================================
-- 2. Tables
-- =========================================================

-- profiles: one row per auth.users row (1:1). Created automatically by the
-- trigger at the bottom of this file when a user signs up.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'guru')),
  full_name text,
  village text,
  avatar_url text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'kn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- gurus: extended attributes shown on Guru profile. id == profiles.id.
create table if not exists public.gurus (
  id uuid primary key references public.profiles(id) on delete cascade,
  headline text,
  bio text,
  years_experience int default 0,
  rating numeric(2,1) default 5.0,
  student_count int default 0,
  appreciation_count int default 0,
  hero_image_url text,
  call_time_from text,
  call_time_until text,
  is_verified boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- skills: master list of skills. Pre-seeded with the categories shown in mockups.
create table if not exists public.skills (
  id serial primary key,
  name text unique not null,
  icon text,
  category text
);

-- guru_skills: M2M between gurus and skills.
create table if not exists public.guru_skills (
  guru_id uuid references public.gurus(id) on delete cascade,
  skill_id int references public.skills(id) on delete cascade,
  primary key (guru_id, skill_id)
);

-- classes: scheduled sessions at Samudaya Bhavanas.
create table if not exists public.classes (
  id uuid primary key default uuid_generate_v4(),
  guru_id uuid references public.gurus(id) on delete cascade,
  title text not null,
  description text,
  category text,
  location text,
  scheduled_at timestamptz not null,
  duration_minutes int default 60,
  hero_image_url text,
  attendee_count int default 0,
  created_at timestamptz not null default now()
);

-- class_registrations: students RSVPing to classes.
create table if not exists public.class_registrations (
  id uuid primary key default uuid_generate_v4(),
  class_id uuid references public.classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (class_id, student_id)
);

-- appreciations: student → guru "Thank You" notes.
create table if not exists public.appreciations (
  id uuid primary key default uuid_generate_v4(),
  guru_id uuid references public.gurus(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  message text not null,
  rating int check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

-- =========================================================
-- 3. Maintain denormalized counters
-- =========================================================
create or replace function public.bump_appreciation_count() returns trigger language plpgsql as $$
begin
  update public.gurus set appreciation_count = appreciation_count + 1 where id = new.guru_id;
  return new;
end;
$$;

drop trigger if exists trg_bump_appreciation on public.appreciations;
create trigger trg_bump_appreciation
  after insert on public.appreciations
  for each row execute procedure public.bump_appreciation_count();

create or replace function public.bump_attendee_count() returns trigger language plpgsql as $$
begin
  update public.classes set attendee_count = attendee_count + 1 where id = new.class_id;
  return new;
end;
$$;

drop trigger if exists trg_bump_attendees on public.class_registrations;
create trigger trg_bump_attendees
  after insert on public.class_registrations
  for each row execute procedure public.bump_attendee_count();

-- =========================================================
-- 4. Auto-create profile row when user signs up
-- =========================================================
create or replace function public.handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =========================================================
-- 5. Row Level Security
-- =========================================================
alter table public.profiles enable row level security;
alter table public.gurus enable row level security;
alter table public.skills enable row level security;
alter table public.guru_skills enable row level security;
alter table public.classes enable row level security;
alter table public.class_registrations enable row level security;
alter table public.appreciations enable row level security;

-- Everyone (authenticated) can read.
create policy "read profiles" on public.profiles for select to authenticated using (true);
create policy "read gurus" on public.gurus for select to authenticated using (true);
create policy "read skills" on public.skills for select to authenticated using (true);
create policy "read guru_skills" on public.guru_skills for select to authenticated using (true);
create policy "read classes" on public.classes for select to authenticated using (true);
create policy "read appreciations" on public.appreciations for select to authenticated using (true);
create policy "read class_registrations" on public.class_registrations for select to authenticated using (true);

-- A user can update their own profile.
create policy "update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- A guru can update their own guru row.
create policy "update own guru" on public.gurus for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- A guru can insert their own guru row (so students-turned-gurus can upgrade).
create policy "insert own guru" on public.gurus for insert to authenticated
  with check (auth.uid() = id);

-- A guru manages their own skill assignments.
create policy "manage own guru_skills" on public.guru_skills for all to authenticated
  using (auth.uid() = guru_id) with check (auth.uid() = guru_id);

-- A guru creates classes for themselves.
create policy "insert own class" on public.classes for insert to authenticated
  with check (auth.uid() = guru_id);
create policy "update own class" on public.classes for update to authenticated
  using (auth.uid() = guru_id) with check (auth.uid() = guru_id);

-- A student registers themselves for a class.
create policy "register self" on public.class_registrations for insert to authenticated
  with check (auth.uid() = student_id);
create policy "cancel self" on public.class_registrations for delete to authenticated
  using (auth.uid() = student_id);

-- A student writes appreciations as themselves.
create policy "send appreciation" on public.appreciations for insert to authenticated
  with check (auth.uid() = student_id);

-- =========================================================
-- 6. Seed: skills master list
-- =========================================================
insert into public.skills (name, icon, category) values
  ('Math', 'calculator', 'Academic'),
  ('Science', 'flask', 'Academic'),
  ('English', 'language', 'Academic'),
  ('Kannada Literature', 'menu-book', 'Language'),
  ('Computer Basics', 'computer', 'Technology'),
  ('Carpentry', 'carpenter', 'Vocational'),
  ('Agriculture', 'agriculture', 'Vocational'),
  ('Heritage', 'history-edu', 'Culture'),
  ('Local Law', 'gavel', 'Civic'),
  ('Traditional Arts', 'palette', 'Culture'),
  ('Health', 'medical-services', 'Wellness'),
  ('Education', 'school', 'Academic')
on conflict (name) do nothing;
