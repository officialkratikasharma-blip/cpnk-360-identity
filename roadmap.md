# CPNK 360° — final functional version

## Done
- Question Bank and Memory Book removed everywhere (profile, admin, home, database tables).
- All student, test, recognition and perk data now read/write the secure CPNK database (no localStorage).
- Admin console moved behind staff sign-in (`/auth`); first account created becomes Super Admin.
- Admin tabs: Dashboard, Students, Tests, Recognition, CPNK Perks, QR Codes, Settings.
- New admin-managed CPNK Perks table (business, category, offer, discount, address, contact, validity, status) — no hard-coded partners; perks start empty.
- Student profile: identity → academic snapshot → tests → progress → teacher note → recognition → CPNK perks → CPNK ID/QR.
- Academic details visible only to CPNK staff and authorised family accounts (enforced by database rules).
- QR payload is always https://cpnk-360-identity.lovable.app/student/<ID>.

## Open (needs the user)
- [ ] Create the first CPNK staff account at `/auth` — required before any student can be added.
- [ ] Enter real students, tests, recognitions and real partner perks.
