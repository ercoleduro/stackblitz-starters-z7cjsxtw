# Project memory

## Product intent & audience

- Next.js app backed by Supabase; includes authentication flows (password reset via email link).
- User communicates in Italian; project details/docs may be Italian-facing.

## Brand personality & voice

- Not yet established; no explicit brand input so far.

## Visual design & UX direction

- No specific design direction observed yet (issue was infrastructural, not visual).

## Decisions, constraints & rationale

- Supabase client is initialized **lazily** (not at module import time) so a missing/late-loaded `SUPABASE_URL`/key can never crash the whole app into a blank screen. Keep this pattern for any new Supabase usage; same export surface maintained for existing importers.
- Environment variables live in `.env`; a crash of the dev/preview server can occur if it started before env vars existed — restart/reload resolves stale-env issues. Build verified passing.
- Fixed password-reset email link to point to the actual reset page (previously a non-existent route). Ensure auth email templates reference valid routes if adding new ones.
- Dev server runs outside the sandbox and cannot be restarted directly from here.

## Open questions & assumptions

- Assumed `.env` Supabase keys are correct (present and inlined at build time).
- Unverified whether preview remains stable after user reloads/restarts the dev server.
- Full product scope, brand, and design system not yet known.