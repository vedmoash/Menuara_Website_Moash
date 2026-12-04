# Menuara website (Stage 2)
Static site. No build step.
Deploy: push this folder to GitHub, import it in Vercel (Framework: Other, no build command, output folder: root), then add domain menuara.in.
All files sit in one folder (no subfolders), so upload every file inside this folder.
Pages: / , /request-access , /secure-access (sign in, hidden and noindex) , /privacy , /terms
Test: 1) open /request-access and submit a request  2) in Supabase Table Editor > tenants it shows as pending  3) /secure-access with that account shows "waiting for approval"
4) approve in SQL Editor: select approve_tenant('TENANT_ID', (select id from plans where code='restaurant_standard'), 12);  5) sign in again.
Note: approve_tenant needs your super admin session, so until the Super Admin panel exists run this instead:
update tenants set status='active', plan_id=(select id from plans where code='restaurant_standard'), subscription_starts_at=now(), subscription_ends_at=now()+interval '12 months' where id='TENANT_ID';
