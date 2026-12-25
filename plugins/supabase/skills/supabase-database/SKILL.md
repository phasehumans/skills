---
name: supabase-database
description: "Changes a Supabase database safely: migrations, row level security, policies, types and slow queries. Use when working with Supabase tables, RLS, auth rules or storage rules, or when a Supabase query returns nothing or is refused."
argument-hint: '[table, policy or problem]'
---

# Supabase database

In most Supabase apps the browser talks to the database directly. So the policies are the security. There is no server behind them that catches a mistake.

The plugin's connection only reads. Make changes with migrations in the repository.

## Changing the schema

1. Look at what is there: the `supabase/migrations` folder, and `supabase migration list` for a linked project.
2. `supabase migration new <name>`, then write the SQL.
3. `supabase db reset` runs every migration on the **local** database. It deletes the local data. **Never add `--linked` or `--remote` to it**: that deletes the real one.
4. Make the types again: `supabase gen types --lang typescript --local`, into the file that the project uses.
5. The real project gets it with `supabase db push`, or from CI. Run that only when the user asks.

Do not edit a migration that has already run somewhere else. Write a new one.

For a table with data: add a column that can be empty, fill it, then make it required. Build an index on a large table with `create index concurrently`. It cannot run inside a transaction, so give it its own migration.

## Row level security

**Every table in an exposed schema, such as `public`, needs it:**

```sql
alter table public.notes enable row level security;

create policy "owners read their notes" on public.notes
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "owners add their notes" on public.notes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
```

- `using` decides which existing rows you see. `with check` decides which new values are allowed. **An update needs both**, or a user can give a row to someone else.
- Write one policy for each action, and name the role.
- `(select auth.uid())` runs once for the query. `auth.uid()` alone can run for each row.
- Put an index on the columns that the policies use.
- `user_metadata` can be changed by the user. Never use it for permissions. Use `app_metadata` or a table.
- A view skips the policies unless it has `security_invoker = true`.
- A `security definer` function also skips them. Set `search_path = ''` in it, check the user inside it, and keep it out of the exposed schema.
- The secret key (or `service_role`) skips every policy. It must never be in the browser.

## An empty result with no error

Nearly always a policy: rows that you may not see look like rows that do not exist. Check, in this order: is RLS on with no policy, is the user signed in for this request, does the policy name the right role, does an insert with `.select()` also have a select policy.

## Test as a user

The SQL editor is an administrator and sees everything. Test like this:

```sql
begin;
set local role authenticated;
set local request.jwt.claims to '{"sub":"<user id>","role":"authenticated"}';
select * from public.notes;
rollback;
```

For each table that changed:

- [ ] the owner can do what they should
- [ ] another user sees nothing and changes nothing
- [ ] `anon` gets only what is public
