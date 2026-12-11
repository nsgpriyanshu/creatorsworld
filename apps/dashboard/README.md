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
collects a name, email, and password. A workspace owner assigns staff access
by setting `app_metadata.dashboard_role` through trusted Supabase Auth Admin
tooling. Supported roles are `owner`, `admin`, `engineer`, `support`, and
`viewer`. The first owner must be provisioned by a Supabase project
administrator. The dashboard checks this trusted metadata on the server and
denies access when no supported role is assigned; never use `user_metadata`
for authorization.

The public welcome page is `/`. Signed-in users can access the protected
dashboard at `/dashboard`; successful sign-in and email confirmation take
users there.

## Validation

```bash
npm run lint --workspace apps/dashboard
npm run check-types --workspace apps/dashboard
npm run build --workspace apps/dashboard
```
