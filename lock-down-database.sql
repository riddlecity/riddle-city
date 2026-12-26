-- Locks the database so the public (browser) key can no longer read or change game data.
-- Run in the Supabase SQL editor ONLY AFTER the matching code is live on Vercel:
-- the server now uses the service-role key, which these rules don't apply to.

begin;

do $$
declare p record;
begin
  for p in
    select tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('groups', 'group_members', 'profiles', 'riddle_progress', 'riddles', 'tracks')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- Row level security stays on, so no policy means no public access. Tracks are public info.
create policy "Public can read tracks" on public.tracks for select using (true);

commit;

-- UNDO (only if the site breaks): highlight the lines below without the leading "--" and run them.
-- create policy "Allow read access to group members" on public.group_members for select using (true);
-- create policy "Allow insert for joining groups" on public.group_members for insert with check (true);
-- create policy "Allow delete for leaving groups" on public.group_members for delete using (true);
-- create policy "Allow read access by group_id" on public.groups for select using (true);
-- create policy "Allow insert for authenticated users" on public.groups for insert with check (true);
-- create policy "Allow update for group members" on public.groups for update using (true);
-- create policy "Allow read access to profiles" on public.profiles for select using (true);
-- create policy "Allow insert for new profiles" on public.profiles for insert with check (true);
-- create policy "Allow read access to riddle progress" on public.riddle_progress for select using (true);
-- create policy "Allow insert for riddle progress" on public.riddle_progress for insert with check (true);
-- create policy "Allow update for riddle progress" on public.riddle_progress for update using (true);
-- create policy "Allow read access to riddles" on public.riddles for select using (true);
