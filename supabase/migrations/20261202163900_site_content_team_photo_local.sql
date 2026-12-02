-- The provost's photo is served from the site itself (public/team/provost.webp,
-- 256px, 6 KB) instead of crm-world.org.ng, which took 7 to 14 seconds to send
-- the image: longer than next/image waits, so the About page showed a broken
-- image. Only an entry still pointing at the old link changes; anything an
-- admin has set since is left alone.

update public.site_content
set value = (
  select jsonb_agg(
    case
      when person ->> 'image' = 'https://crm-world.org.ng/wp-content/uploads/2024/08/d53dc91a-edb4-4f51-9394-30cd5246a9fd-e1723657949471.png'
        then jsonb_set(person, '{image}', to_jsonb('/team/provost.webp'::text))
      else person
    end
    order by position
  )
  from jsonb_array_elements(value) with ordinality as entries (person, position)
)
where key = 'team'
  and value @> '[{"image": "https://crm-world.org.ng/wp-content/uploads/2024/08/d53dc91a-edb4-4f51-9394-30cd5246a9fd-e1723657949471.png"}]';
