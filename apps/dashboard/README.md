# Creator's World Dashboard

## Local development

Run the dashboard from the repository root:

```bash
npm run dev --workspace apps/dashboard
```

The dashboard uses the same Supabase project as `apps/web`. Provide
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the dashboard
environment (for local development, add them to `apps/dashboard/.env.local`).
Never use the service-role key in the dashboard.

For email confirmation, add the dashboard callback URL to the Supabase Auth
redirect URL allow list:

```text
http://localhost:3001/auth/callback
```

Add the deployed dashboard's `/auth/callback` URL there as well. Sign-up only
collects a name, email, and password. New registrations are created as client
accounts by the database trigger in `migration/2026-12-11-dashboard-accounts.sql`.
Apply that migration to the shared Supabase project before using the dashboard.
The `migration/` directory is intentionally excluded from Git.
Profile pictures use the existing `profile` Storage bucket. Its Storage
policies must allow each signed-in user to read, upload, and update their own
`{userId}/avatar` object. If avatar uploads fail with a Storage RLS error, run
`migration/2026-12-12-profile-bucket-policies.sql` in the Supabase SQL Editor.

The first Owner must be bootstrapped by a Supabase project administrator after
the Owner has registered and confirmed their email. In the Supabase SQL Editor,
find their UUID under **Authentication → Users**, then run:

```sql
update public.dashboard_accounts
set account_type = 'owner', status = 'active'
where user_id = 'REPLACE_WITH_OWNER_AUTH_USER_UUID'::uuid;
```

After that, the Owner can assign roles and suspend/restore accounts at
`/dashboard/team`. The only account roles are `owner`, `admin`, and `client`.
The account table has row-level security: users can read their own account,
while only an active Owner can read all accounts or change another account's
access. Authorization is read from this table, not from user-editable Auth
metadata. Do not expose a Supabase service-role key to the browser.

Clients can self-register and are routed to their own dashboard. Website status
and billing are intentionally separate data modules; this repository currently
has no client-project or billing records to display, so the client page shows an
empty state until those data sources are defined and linked.

The public welcome page is `/`. Signed-in users can access the protected
dashboard at `/dashboard`; successful sign-in and email confirmation take
users to the appropriate client or staff workspace.

## Validation

```bash
npm run lint --workspace apps/dashboard
npm run check-types --workspace apps/dashboard
npm run build --workspace apps/dashboard
```
