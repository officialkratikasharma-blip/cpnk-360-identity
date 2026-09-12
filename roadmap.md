# CPNK 360° — secure real-data upgrade

## Done
- Lovable Cloud backend enabled.
- Secure database created: students (demo/real flag, active/inactive/archived), tests (auto percentage),
  achievements, attendance records, memories (pending/approved moderation), benefits, question bank
  resources, staff roles (super_admin/admin/teacher), parent-guardian access links, audit log.
- Row Level Security on every table; permission helpers moved to a private schema.
- Public identity lookup function returns ONLY name, ID, class, batch, session, verified status.
- Demo data migrated: 5 demo students + tests/achievements/memories, 11 demo partners, 26 demo chapters — all flagged DEMO.
- Email/password sign-in and Google sign-in enabled.

## Remaining (next turn)
- [ ] `/auth` login page (email + Google), first sign-in becomes Super Admin automatically.
- [ ] Move `/admin` under `_authenticated` + staff-role gate; keep existing admin design.
- [ ] Server functions: public identity, private academic data (staff or linked guardian only),
      admin CRUD for students/tests/achievements/notes/benefits/question bank/memories, audit writes.
- [ ] Rewire student profile: public identity always; "View Academic Progress" gate for private data.
- [ ] Rewire benefits / question bank / memory book to database records.
- [ ] Admin: archive instead of delete, session filter, per-student test manager, guardian invites,
      memory moderation, dashboard stats from DB, demo-vs-real badges.
- [ ] QR codes use https://cpnk-360-identity.lovable.app (never preview/localhost).
- [ ] Retire `src/lib/cpnk-store.ts` (localStorage) once all screens read from the database.
- [ ] Responsive + production checks at 360/390/430/768/1024/1440.
