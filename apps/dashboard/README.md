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

Add the deployed dashboard's `/auth/callback` URL there as well. New accounts
store `name` and a public `role` (`creator` or `brand`) in Supabase Auth user
metadata. Do not use user-editable metadata to authorize privileged actions.

The public welcome page is `/`. Signed-in users can access the protected
dashboard at `/dashboard`; successful sign-in and email confirmation take
users there.

## Validation

```bash
npm run lint --workspace apps/dashboard
npm run check-types --workspace apps/dashboard
npm run build --workspace apps/dashboard
```
