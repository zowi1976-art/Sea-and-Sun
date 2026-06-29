-- ============================================================
-- SEA & SUN — Add your first staff member
-- ============================================================
-- Step 1: In the Supabase dashboard, go to Authentication > Users
--         and click "Add user" to create a login (email + password)
--         for yourself or each staff member.
--
-- Step 2: Copy the new user's UUID from that screen, then run the
--         query below for each person, replacing the placeholders.
--         Use role = 'owner' for yourself, 'manager' or 'editor' for
--         other staff (all three can manage products today — the
--         role field is there so you can restrict permissions further
--         later without a schema change).
-- ============================================================

insert into staff_profiles (id, email, full_name, role)
values (
  'PASTE-USER-UUID-HERE',
  'owner@example.com',
  'Store Owner',
  'owner'
)
on conflict (id) do update set
  email = excluded.email,
  full_name = excluded.full_name,
  role = excluded.role;
