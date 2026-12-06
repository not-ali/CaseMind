-- Adds a public profile (description and background) to each suspect in the case JSON.
-- Suspect ids are unchanged, so existing questions, culprits, and progress rows still match.

with suspect_profiles(case_id, suspect_id, description, background) as (
  values
    (1, 'ahmed', 'Leads the prototype team and oversees calibration and testing of the device.', 'Ahmed has led the project for three years and is known for careful, detailed work. He handled the prototype calibration and kept the lab equipment logs. As part of the team he has access to the research wing.'),
    (1, 'hamza', 'Manages building security and reviews access to the research wing.', 'Hamza maintains the access card system and reviews entry records at the end of each day. He joined the company last year and has run several security audits of the lab.'),
    (1, 'sarah', 'Supports the research team with materials, documentation, and demonstration setup.', 'Sarah prepares research materials and organizes paperwork for each demonstration. She works closely with the engineering team and reports to the research director.'),
    (2, 'daniel', 'Oversees building maintenance, keys, and contractor schedules.', 'Daniel has managed the building for more than a decade. He keeps the key registers and coordinates every visit from outside contractors. He is usually the first person called when a lock needs attention.'),
    (2, 'mariam', 'Cares for the collection and records the condition of each piece.', 'Mariam has worked with the collection since it arrived at the museum. She inspects each piece, schedules conservation work, and keeps detailed notes on every object she handles.'),
    (2, 'bilal', 'Patrols the building after hours and logs each round.', 'Bilal has worked the night shift for five years. He completes a patrol every hour, records what he sees in the guard log, and reports directly to the building manager.'),
    (3, 'usman', 'Handles the company legal matters and manages confidential case files.', 'Usman has represented the company for eight years. He manages sensitive case files, communicates with outside counsel, and has been involved in the current matter from the start.'),
    (3, 'ayesha', 'Manages office records, filing, and the visitor schedule.', 'Ayesha keeps the office running smoothly. She maintains the filing system, schedules meetings, and signs in visitors. She has been with the company for six years.'),
    (3, 'farhan', 'Maintains company computer systems, email, and document archives.', 'Farhan manages the email servers and the document archive. He has administrator access to company systems and handles routine transfers between storage systems.')
)
update public.cases as c
set
  suspects = (
    select coalesce(
      jsonb_agg(
        case
          when p.suspect_id is null then t.suspect
          else t.suspect || jsonb_build_object(
            'description', p.description,
            'background', p.background
          )
        end
        order by t.ordinal
      ),
      '[]'::jsonb
    )
    from jsonb_array_elements(c.suspects) with ordinality as t(suspect, ordinal)
    left join suspect_profiles p
      on p.case_id = c.id
      and p.suspect_id = t.suspect->>'id'
  ),
  updated_at = now()
where c.id in (select case_id from suspect_profiles);
