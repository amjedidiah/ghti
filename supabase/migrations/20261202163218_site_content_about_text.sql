-- GHTI's "About Us" text and contact details (client inputs #9, #10 and #32,
-- received 2 Dec 2026), copied from the cloud project so a local reset or a
-- rebuilt database starts with them, as the welcome and mission do
-- (20261120135916_site_content.sql). At the user's request (2 Dec 2026) the
-- officers' names, roles and the provost's photo link are committed: they
-- are public on the About page, and the photo is already on crm-world.org.ng.
--
-- Never overwrites: where a row exists (the cloud project, or text an admin
-- has changed since), it is kept. Later edits made in /admin/content belong
-- in a new migration like this one, so they survive a reset too.

insert into public.site_content (key, value) values
  ('about_intro', $j$"Welcome to Great Harvest Theological Institute, where faith meets scholarship in a vibrant community of learners and leaders. At our core, we are dedicated to equipping individuals with a deep, transformative understanding of theology and ministry that resonates both personally and globally."$j$::jsonb),
  ('history', $j$[
  "Most of the existing theological institutions in Nigeria and other African nations, and indeed all over the world, are either not well designed to cater for the great need of properly and adequately training effective church leaders, workers, Christian men and women who will sustain, gather, preserve, nurture and transform the great harvest in the church in Africa; or are grossly lacking in the right personnel resources, especially leadership disposition to pursue this objective; or are incapacitated by a compromised vision bereft of an appropriate blend of sound spiritual fervency, theological and academic excellence, practical and existential relevance to the African setting.",
  "Thus there is a great and urgent need for a God-driven theological institution that would fill this enormous and all-important gap. We are pleased to announce that, by the special grace of God, the Great Harvest Theological Institute has been founded for this purpose."
]$j$::jsonb),
  ('values', $j$[
  {
    "body": "We are committed to providing a robust educational experience that encourages critical thinking and theological reflection.",
    "title": "Academic Excellence"
  },
  {
    "body": "We emphasize the importance of personal spiritual growth and development as an integral part of theological education.",
    "title": "Spiritual Formation"
  },
  {
    "body": "We believe in the power of collaborative learning and service, fostering a supportive community where diverse perspectives are valued and explored.",
    "title": "Community Engagement"
  },
  {
    "body": "We aim to prepare our students to engage with the global context, understanding and addressing the varied and complex needs of our world.",
    "title": "Global Perspective"
  }
]$j$::jsonb),
  ('team', $j$[
  {
    "body": "Provost",
    "image": "https://crm-world.org.ng/wp-content/uploads/2024/08/d53dc91a-edb4-4f51-9394-30cd5246a9fd-e1723657949471.png",
    "title": "Prof. Lawrence O. Ettu"
  },
  {
    "body": "Registrar",
    "title": "Pst. Pius Udoada"
  },
  {
    "body": "Dean and Study Centre Coordinator",
    "title": "Pst. Victor Nwaodu (Ph.D.)"
  },
  {
    "body": "Financial Officer",
    "title": "Sis. Patience Eboh"
  },
  {
    "body": "Technical Officer",
    "title": "Engr. Eze Ukaoha"
  }
]$j$::jsonb),
  ('contact_address', $j$"19, Amauzari Street, Owerri, Imo State"$j$::jsonb),
  ('contact_phone', $j$"+234 816 187 3416"$j$::jsonb),
  ('map_query', $j$"19 Amauzari Street, Owerri, Imo State, Nigeria"$j$::jsonb),
  ('office_hours', $j$"Monday to Friday, 9am to 5pm"$j$::jsonb)
on conflict (key) do nothing;
