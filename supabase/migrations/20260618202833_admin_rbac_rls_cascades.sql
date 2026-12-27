-- 1. profiles table: role lives here, never in client-writable user_metadata
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "Users can read own profile" on public.profiles
  for select using (auth.uid() = id);

-- 2. Auto-create profile row on signup (security definer bypasses RLS for the insert)
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Backfill profiles for users that already exist
insert into public.profiles (id) select id from auth.users
on conflict (id) do nothing;

-- 3. Close the open-write hole: enable RLS and add admin-only write policies
alter table public.categories enable row level security;
alter table public.sections enable row level security;
alter table public.questions enable row level security;

create policy "Admins manage categories" on public.categories for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "Admins manage sections" on public.sections for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "Admins manage questions" on public.questions for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- 4. Cascade deletes through the content hierarchy
alter table public.sections drop constraint sections_category_id_fkey;
alter table public.sections add constraint sections_category_id_fkey
  foreign key (category_id) references public.categories(id) on delete cascade;
alter table public.questions drop constraint questions_category_id_fkey;
alter table public.questions add constraint questions_category_id_fkey
  foreign key (category_id) references public.categories(id) on delete cascade;
alter table public.questions drop constraint questions_section_id_fkey;
alter table public.questions add constraint questions_section_id_fkey
  foreign key (section_id) references public.sections(id) on delete cascade;

-- 5. Fix the orphan-row bug: add missing FK on question_id
alter table public.user_bookmarks add constraint user_bookmarks_question_id_fkey
  foreign key (question_id) references public.questions(id) on delete cascade;
alter table public.user_notes add constraint user_notes_question_id_fkey
  foreign key (question_id) references public.questions(id) on delete cascade;
alter table public.user_revealed add constraint user_revealed_question_id_fkey
  foreign key (question_id) references public.questions(id) on delete cascade;
alter table public.user_viewed add constraint user_viewed_question_id_fkey
  foreign key (question_id) references public.questions(id) on delete cascade;
