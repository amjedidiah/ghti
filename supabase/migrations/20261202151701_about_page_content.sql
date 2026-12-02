-- Three more pieces of GHTI's text for the About page (client input #9, sent
-- 2 Dec 2026): an introduction, the institution's values and its officers.
-- Shapes are checked by the app (lib/site-content.ts): `about_intro` is a
-- string; `values` and `team` are lists of { title, body } (a value's name and
-- text; a person's name and role).
--
-- No content is inserted here: the repository is public, and the officers'
-- names are entered as site content, not committed.

alter table public.site_content drop constraint site_content_key_known;
alter table public.site_content add constraint site_content_key_known check (key in (
  'welcome', 'mission', 'history', 'statement_of_faith',
  'about_intro', 'values', 'team',
  'contact_address', 'contact_phone', 'contact_email', 'map_query', 'office_hours',
  'data_controller', 'privacy_email', 'application_fee'
));

comment on table public.site_content is
  'Public text GHTI edits in /admin/content (welcome, mission, About page introduction, motivation, values, team, Statement of Faith, contact and privacy details, application fee). Anyone reads; admins write.';
