-- GHTI's feedback on the application form (17 Dec 2026):
--   * the means of identification, the pastor's endorsement and proof of
--     payment are required documents, like certificates and the photo;
--   * each referee needs an email address (as well as a name and phone
--     number), and no two referees may share a name, phone number or email;
--   * a referee cannot be the applicant or their pastor: no referee may have
--     the applicant's name, phone number or email, or the pastor's name or
--     phone number (the form asks no pastor's email);
--   * every institution needs the years attended (from and to).
-- The applicant's email address was already required; "the email address"
-- in the feedback meant the referees' (confirmed by the developer).
--
-- Only submitting changes: drafts may stay incomplete, and applications
-- submitted before this migration keep their status. The form's own checks
-- (applicationSubmitSchema, APPLICATION_DOCUMENTS) match these.

-- A person's name in a form that compares equal however it was typed: its
-- words without titles or dots, in lower case and in order, so
-- "Rev. Eze  John" matches "john eze". Null when empty, so an empty answer
-- never matches. Matches nameKey() and NAME_TITLES in
-- lib/validation/application.ts.
create or replace function private.name_key(p_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(array_to_string(array(
    select w
    from regexp_split_to_table(lower(regexp_replace(coalesce(p_name, ''), '[.,]', ' ', 'g')), '\s+') as w
    where w <> ''
      and w <> all (array[
        'mr', 'mrs', 'ms', 'miss', 'dr', 'prof', 'rev', 'revd', 'pastor', 'pst', 'bishop', 'apostle', 'evangelist', 'elder', 'deacon', 'deaconess', 'chief', 'engr', 'sir'
      ])
    order by w collate "C"
  ), ' '), '')
$$;

revoke execute on function private.name_key(text) from public, anon;

create or replace function public.submit_application(p_application_id uuid)
returns public.applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  app public.applications;
  missing text[] := array[]::text[];
  doc_kind public.document_kind;
begin
  select * into app
  from public.applications
  where id = p_application_id and applicant_id = (select auth.uid())
  for update;

  if not found then
    raise exception 'Application not found' using errcode = 'P0002';
  end if;
  if app.status <> 'draft' then
    raise exception 'Application already submitted' using errcode = '55000';
  end if;

  if app.programme_id is null or not exists (
    select 1 from public.programmes p where p.id = app.programme_id and p.status = 'published'
  ) then
    missing := array_append(missing, 'programme_id');
  end if;
  if app.intake_term_id is null or not exists (
    select 1 from public.terms t where t.id = app.intake_term_id and t.accepting_applications
  ) then
    missing := array_append(missing, 'intake_term_id');
  end if;

  -- Required answers, in the order of the form's steps.
  if coalesce(trim(app.surname), '') = '' then missing := array_append(missing, 'surname'); end if;
  if coalesce(trim(app.first_name), '') = '' then missing := array_append(missing, 'first_name'); end if;
  if app.date_of_birth is null then missing := array_append(missing, 'date_of_birth'); end if;
  if app.gender is null then missing := array_append(missing, 'gender'); end if;
  if coalesce(trim(app.nationality), '') = '' then missing := array_append(missing, 'nationality'); end if;
  if app.marital_status is null then missing := array_append(missing, 'marital_status'); end if;
  if coalesce(trim(app.phone), '') = '' then missing := array_append(missing, 'phone'); end if;
  if coalesce(trim(app.email), '') = '' then missing := array_append(missing, 'email'); end if;
  if coalesce(trim(app.address), '') = '' then missing := array_append(missing, 'address'); end if;
  if coalesce(trim(app.permanent_address), '') = '' then
    missing := array_append(missing, 'permanent_address');
  end if;
  if coalesce(trim(app.next_of_kin_name), '') = '' then missing := array_append(missing, 'next_of_kin_name'); end if;
  if coalesce(trim(app.next_of_kin_relationship), '') = '' then
    missing := array_append(missing, 'next_of_kin_relationship');
  end if;
  if coalesce(trim(app.next_of_kin_phone), '') = '' then missing := array_append(missing, 'next_of_kin_phone'); end if;
  if app.born_again is null then missing := array_append(missing, 'born_again'); end if;
  if coalesce(trim(app.church), '') = '' then missing := array_append(missing, 'church'); end if;
  if coalesce(trim(app.pastor_name), '') = '' then missing := array_append(missing, 'pastor_name'); end if;
  if coalesce(trim(app.pastor_phone), '') = '' then missing := array_append(missing, 'pastor_phone'); end if;

  if not exists (
    select 1 from jsonb_array_elements(app.education) e
    where coalesce(trim(e ->> 'institution'), '') <> '' and coalesce(trim(e ->> 'certificate'), '') <> ''
  ) then
    missing := array_append(missing, 'education');
  end if;
  -- Every institution given needs the year started and the year left.
  if exists (
    select 1 from jsonb_array_elements(app.education) e
    where coalesce(trim(e ->> 'institution'), '') <> ''
      and (coalesce(trim(e ->> 'from'), '') = '' or coalesce(trim(e ->> 'to'), '') = '')
  ) then
    missing := array_append(missing, 'education_years');
  end if;

  if (
    select count(*) from jsonb_array_elements(app.referees) r
    where coalesce(trim(r ->> 'name'), '') <> ''
      and coalesce(trim(r ->> 'phone'), '') <> ''
      and coalesce(trim(r ->> 'email'), '') <> ''
  ) < 2 then
    missing := array_append(missing, 'referees');
  end if;
  -- No two referees share a name (ignoring case, spacing and word order), a
  -- phone number (stored as E.164) or an email address (stored in lower
  -- case). An empty answer is null here, so it never counts as a repeat.
  if exists (
    select 1
    from jsonb_array_elements(app.referees) with ordinality as a (value, n)
    join jsonb_array_elements(app.referees) with ordinality as b (value, n) on a.n < b.n
    where private.name_key(a.value ->> 'name') = private.name_key(b.value ->> 'name')
       or nullif(trim(a.value ->> 'phone'), '') = nullif(trim(b.value ->> 'phone'), '')
       or lower(nullif(trim(a.value ->> 'email'), '')) = lower(nullif(trim(b.value ->> 'email'), ''))
  ) then
    missing := array_append(missing, 'referees_repeated');
  end if;
  -- No referee is the applicant (their name with or without their other
  -- names, their phone or their email) or the pastor (name or phone).
  if exists (
    select 1 from jsonb_array_elements(app.referees) r
    where private.name_key(r ->> 'name') in (
            private.name_key(concat_ws(' ', app.first_name, app.surname)),
            private.name_key(concat_ws(' ', app.first_name, app.other_names, app.surname)),
            private.name_key(app.pastor_name)
          )
       or nullif(trim(r ->> 'phone'), '') in (nullif(trim(app.phone), ''), nullif(trim(app.pastor_phone), ''))
       or lower(nullif(trim(r ->> 'email'), '')) = lower(nullif(trim(app.email), ''))
  ) then
    missing := array_append(missing, 'referees_applicant_or_pastor');
  end if;

  -- Every document slot is required, in the order the form shows them.
  foreach doc_kind in array
    array['transcript', 'photo', 'id_card', 'endorsement', 'payment_proof']::public.document_kind[]
  loop
    if not exists (
      select 1 from public.documents d where d.application_id = app.id and d.kind = doc_kind
    ) then
      missing := array_append(missing, doc_kind::text);
    end if;
  end loop;

  if app.pledge_given_at is null then missing := array_append(missing, 'pledge'); end if;
  if app.consent_given_at is null then missing := array_append(missing, 'consent'); end if;

  if cardinality(missing) > 0 then
    raise exception 'Application incomplete'
      using errcode = '23514', detail = array_to_string(missing, ',');
  end if;

  update public.applications
  set status = 'submitted', submitted_at = now()
  where id = app.id
  returning * into app;

  return app;
end;
$$;

comment on function public.submit_application(uuid) is
  'Submit the caller''s draft application after checking it is complete (the paper form''s required answers, the years at each institution, two different referees with a name, phone and email who are neither the applicant nor the pastor, all five documents, the pledge and consent). Raises 23514 with the missing fields in DETAIL.';
