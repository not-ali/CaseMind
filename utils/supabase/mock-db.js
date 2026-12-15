import { randomUUID } from "node:crypto";
import { applyIframeCookieOptions } from "@/utils/supabase/cookie-options";

export const MOCK_SESSION_COOKIE = "casemind_mock_session";

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  );
}

export function isSupabaseAdminConfigured() {
  return Boolean(
    isSupabaseConfigured() && process.env.SUPABASE_SECRET_KEY?.trim()
  );
}

function createInitialCases() {
  const now = new Date().toISOString();

  return [
    {
      id: 1,
      status: "published",
      title: "The Vanished Prototype",
      description:
        "A classified neural-bridge prototype disappeared from Sector 4 Lab overnight. Access logs show three staff members entered the wing after 9:00 PM, yet the vault alarm never triggered.",
      suspects: [
        {
          id: "ahmed",
          name: "Ahmed Raza",
          role: "Lead Hardware Engineer",
          description:
            "Leads the prototype team and oversees calibration and testing of the device.",
          background:
            "Ahmed has led the project for three years and is known for careful, detailed work. He handled the prototype calibration and kept the lab equipment logs. As part of the team he has access to the research wing.",
        },
        {
          id: "hamza",
          name: "Hamza Tariq",
          role: "Security Systems Lead",
          description:
            "Manages building security and reviews access to the research wing.",
          background:
            "Hamza maintains the access card system and reviews entry records at the end of each day. He joined the company last year and has run several security audits of the lab.",
        },
        {
          id: "sarah",
          name: "Sarah Malik",
          role: "Research Coordinator",
          description:
            "Supports the research team with materials, documentation, and demonstration setup.",
          background:
            "Sarah prepares research materials and organizes paperwork for each demonstration. She works closely with the engineering team and reports to the research director.",
        },
      ],
      variations: [
        {
          culprit: "hamza",
          solution:
            "Hamza used his security administrator privileges to place the Sector 4 vault door in maintenance bypass mode at 21:42, allowing him to remove the prototype without triggering an alarm. He staged the calibration bench to cast suspicion on Ahmed, but the diagnostic console log recorded his override badge token.",
          evidence: [
            {
              id: "ev-1",
              name: "Vault Bypass Audit Log",
              description:
                "At 21:42, Vault Door 4B was switched to silent maintenance mode for 11 minutes using an elevated security console token registered to Hamza's terminal.",
            },
            {
              id: "ev-2",
              name: "Calibration Bench Photo",
              description:
                "The prototype's protective casing rests open on the calibration bench. An anti-static wrist strap was left unclipped beside Ahmed's soldering iron.",
            },
            {
              id: "ev-3",
              name: "Loading Bay Keycard Scan",
              description:
                "A generic contractor badge scanned out of the rear loading bay at 22:04 carrying a heavy equipment pelican case.",
            },
            {
              id: "ev-4",
              name: "Lab Equipment Sign-Out Sheet",
              description:
                "Sarah signed out two optical sensors at 18:15 for the morning investor demo and returned her lab key to the front desk at 19:00.",
            },
          ],
          questions: {
            ahmed: [
              {
                question: "Why was your calibration bench still powered on after hours?",
                answer:
                  "I ran a thermal soak test until 21:10 and locked the prototype back in the vault before heading home. Someone must have opened the bench area after I left.",
              },
              {
                question: "Did anyone else know the vault combination?",
                answer:
                  "Only the research director and I have the physical keypad code, though security can override the magnetic lock from the guard console.",
              },
            ],
            hamza: [
              {
                question: "Why did the vault alarm fail to sound when the device was taken?",
                answer:
                  "Older relays in Wing 4 sometimes drop telemetry during nightly firmware syncs. I was checking the north corridor cameras around 21:45.",
              },
              {
                question: "Did you use the security console at 21:42?",
                answer:
                  "I run routine diagnostics every evening, though I don't recall touching Wing 4's vault relay specifically.",
              },
            ],
            sarah: [
              {
                question: "Were you in Sector 4 after 9:00 PM?",
                answer:
                  "No, I dropped off the demo checklist before seven and left the building. The front desk guard can confirm I signed out.",
              },
              {
                question: "Who had a reason to move the prototype before tomorrow's demo?",
                answer:
                  "Everyone was stressed about the investor preview, especially Hamza—he kept asking about the unit's insurance valuation all week.",
              },
            ],
          },
        },
        {
          culprit: "ahmed",
          solution:
            "Facing an imminent audit that would expose falsified benchmark metrics, Ahmed removed the prototype himself at 21:30 using his legitimate lab access and carried it out inside a calibration case before switching off the bench power.",
          evidence: [
            {
              id: "ev-1",
              name: "Corrupted Firmware Flash Drive",
              description:
                "Found in the shredder bin: a drive containing the raw benchmark logs showing the prototype failed stability tests by 40%.",
            },
            {
              id: "ev-2",
              name: "Keypad Entry Timestamp",
              description:
                "Vault keypad accepted Ahmed's personal 6-digit PIN at 21:28, while the security office reported no maintenance overrides.",
            },
            {
              id: "ev-3",
              name: "Freight Elevator Weight Log",
              description:
                "Elevator B logged a 28 kg transit from Level 4 to Basement Garage at 21:39—matching the prototype's transport crate.",
            },
            {
              id: "ev-4",
              name: "Visitor & Staff Sign-Out",
              description:
                "Sarah signed out at 20:10; Hamza remained in the ground-floor security booth reviewing CCTV feeds from 21:00 to 23:00.",
            },
          ],
          questions: {
            ahmed: [
              {
                question: "Were the prototype's stability numbers ready for tomorrow's audit?",
                answer:
                  "We were still tuning a few parameters, nothing unusual for a pre-production run. I locked everything up before leaving at 21:00.",
              },
              {
                question: "How did your keypad PIN open the vault at 21:28?",
                answer:
                  "My badge might have been cloned, or the keypad clock is drifted by half an hour.",
              },
            ],
            hamza: [
              {
                question: "Did anyone enter Wing 4 after 9:00 PM?",
                answer:
                  "Ahmed badged back in claiming he forgot his notebook, then took the freight elevator down ten minutes later.",
              },
            ],
            sarah: [
              {
                question: "Did Ahmed seem anxious before the audit?",
                answer:
                  "He spent all afternoon wiping test drives and told me the morning demonstration might have to be postponed indefinitely.",
              },
            ],
          },
        },
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: 2,
      status: "published",
      title: "Midnight at the Meridian Museum",
      description:
        "A priceless 16th-century astrolabe vanished from the Meridian Gallery during a brief power outage. Only three personnel were inside the locked perimeter when the backup generator kicked in.",
      suspects: [
        {
          id: "daniel",
          name: "Daniel Mercer",
          role: "Building Manager",
          description:
            "Oversees building maintenance, keys, and contractor schedules.",
          background:
            "Daniel has managed the building for more than a decade. He keeps the key registers and coordinates every visit from outside contractors. He is usually the first person called when a lock needs attention.",
        },
        {
          id: "mariam",
          name: "Mariam Haddad",
          role: "Senior Curator",
          description:
            "Cares for the collection and records the condition of each piece.",
          background:
            "Mariam has worked with the collection since it arrived at the museum. She inspects each piece, schedules conservation work, and keeps detailed notes on every object she handles.",
        },
        {
          id: "bilal",
          name: "Bilal Qureshi",
          role: "Night Watchman",
          description:
            "Patrols the building after hours and logs each round.",
          background:
            "Bilal has worked the night shift for five years. He completes a patrol every hour, records what he sees in the guard log, and reports directly to the building manager.",
        },
      ],
      variations: [
        {
          culprit: "daniel",
          solution:
            "Daniel tripped the gallery sub-breaker manually using the service closet latch key, giving himself 90 seconds of darkness before backup power restored. Because he controlled the key register, he had copied the display pedestal key weeks earlier.",
          evidence: [
            {
              id: "ev-1",
              name: "Breaker Panel Inspection",
              description:
                "The gallery sub-breaker was switched off manually rather than tripped by an electrical surge; fresh brass filings sit beneath the lock.",
            },
            {
              id: "ev-2",
              name: "Key Register Discrepancy",
              description:
                "Spare pedestal key #4 is signed out to 'Contractor - HVAC' at 23:10, though no contractor visited the museum that night.",
            },
            {
              id: "ev-3",
              name: "Curator Conservation Log",
              description:
                "Mariam finished cataloging the north alcove at 22:30 and locked her conservation toolkit inside the east office.",
            },
            {
              id: "ev-4",
              name: "Guard Patrol RFID Stamps",
              description:
                "Bilal's patrol wand tapped the basement boiler checkpoint at 23:44—two floors away during the 23:45 outage.",
            },
          ],
          questions: {
            daniel: [
              {
                question: "Why was an HVAC contractor listed on the key register at 23:10?",
                answer:
                  "That must be a clerical typo from earlier in the week. No contractors were scheduled after closing.",
              },
              {
                question: "What caused the 23:45 power outage?",
                answer:
                  "Old wiring on the gallery circuit. I happened to be in the mezzanine checking a radiator valve.",
              },
            ],
            mariam: [
              {
                question: "When did you last inspect the astrolabe case?",
                answer:
                  "At 22:15. Both latches were secure, and I noted a slight smudge on the glass that wasn't there earlier.",
              },
            ],
            bilal: [
              {
                question: "Where were you when the lights went out?",
                answer:
                  "Down in the boiler corridor doing my 23:45 round. You can check my RFID patrol checkpoints.",
              },
            ],
          },
        },
        {
          culprit: "mariam",
          solution:
            "Mariam swapped the authentic astrolabe for a museum-grade resin replica during her late conservation check and hid the genuine piece inside a padded archival folio before leaving through the staff courtyard.",
          evidence: [
            {
              id: "ev-1",
              name: "Archival Folio Weight Receipt",
              description:
                "Mariam's outgoing archival tube weighed 2.4 kg more than standard parchment documentation at the west gate scale.",
            },
            {
              id: "ev-2",
              name: "Resin Dust Residue",
              description:
                "Fine synthetic resin shavings were found inside the velvet lining of the display pedestal.",
            },
            {
              id: "ev-3",
              name: "Breaker Timer Switch",
              description:
                "A simple plug-in countdown timer was attached to the basement junction box, set to trip at 23:45.",
            },
          ],
          questions: {
            mariam: [
              {
                question: "Why did you stay until 23:50 for routine conservation notes?",
                answer:
                  "The new exhibition catalog deadline is tomorrow morning, and I needed clear lighting measurements.",
              },
            ],
            daniel: [
              {
                question: "Did anyone request access to the conservation workshop tonight?",
                answer:
                  "Only Mariam—she asked me not to disturb the east wing while she photographed artifacts.",
              },
            ],
            bilal: [
              {
                question: "Did you notice anything unusual on your rounds?",
                answer:
                  "Mariam carried a heavy sealed portfolio tube out right after the backup lights stabilized.",
              },
            ],
          },
        },
      ],
      created_at: now,
      updated_at: now,
    },
    {
      id: 3,
      status: "published",
      title: "The Leaked Dossier",
      description:
        "Confidential merger files were leaked to a rival firm hours before market open. Digital forensics narrowed the breach down to an internal workstation in the executive suite.",
      suspects: [
        {
          id: "usman",
          name: "Usman Siddiqui",
          role: "Corporate Counsel",
          description:
            "Handles the company legal matters and manages confidential case files.",
          background:
            "Usman has represented the company for eight years. He manages sensitive case files, communicates with outside counsel, and has been involved in the current matter from the start.",
        },
        {
          id: "ayesha",
          name: "Ayesha Khan",
          role: "Office Manager",
          description:
            "Manages office records, filing, and the visitor schedule.",
          background:
            "Ayesha keeps the office running smoothly. She maintains the filing system, schedules meetings, and signs in visitors. She has been with the company for six years.",
        },
        {
          id: "farhan",
          name: "Farhan Aziz",
          role: "Systems Administrator",
          description:
            "Maintains company computer systems, email, and document archives.",
          background:
            "Farhan manages the email servers and the document archive. He has administrator access to company systems and handles routine transfers between storage systems.",
        },
      ],
      variations: [
        {
          culprit: "farhan",
          solution:
            "Farhan created a hidden automated forwarding rule on the legal archive server and routed the encrypted dossier through a staging proxy at 02:14 AM, masking the transfer as a routine backup job.",
          evidence: [
            {
              id: "ev-1",
              name: "Mail Relay Header Trace",
              description:
                "Outbound archive packet #8841 left via an unlisted staging relay configured with Farhan's SSH fingerprint at 02:14 AM.",
            },
            {
              id: "ev-2",
              name: "Executive Suite Door Log",
              description:
                "Physical keycard logs show neither Usman nor Ayesha entered the 12th floor after 19:30.",
            },
            {
              id: "ev-3",
              name: "Printer Spool History",
              description:
                "Ayesha printed three binder copies for the board packet at 18:40 and locked them in the conference safe.",
            },
          ],
          questions: {
            farhan: [
              {
                question: "Why was a staging relay active on the mail server at 2:14 AM?",
                answer:
                  "Automated nightly snapshots sometimes spin up secondary relays during index compression. Nothing unusual there.",
              },
            ],
            usman: [
              {
                question: "Who besides you could decrypt the merger dossier?",
                answer:
                  "Only IT has root access to the key vault if a recovery token is triggered.",
              },
            ],
            ayesha: [
              {
                question: "Did anyone ask for physical copies or office access late last night?",
                answer:
                  "Farhan asked me for the server closet key before I left, saying he needed to replace a noisy fan.",
              },
            ],
          },
        },
        {
          culprit: "usman",
          solution:
            "Usman photographed the printed merger brief in the boardroom using an unmonitored personal device and handed the micro-SD card to an outside courier at the lobby coffee bar before morning.",
          evidence: [
            {
              id: "ev-1",
              name: "Boardroom Smart-Glass Log",
              description:
                "The executive boardroom privacy tint was engaged by Usman's badge at 20:15 for 25 minutes.",
            },
            {
              id: "ev-2",
              name: "Conference Safe Access",
              description:
                "Usman opened the board packet safe at 20:12—the only entry after Ayesha locked it at 18:45.",
            },
            {
              id: "ev-3",
              name: "Server Audit Confirmation",
              description:
                "Digital vault logs confirm zero bytes were downloaded or emailed from the digital archive all night.",
            },
          ],
          questions: {
            usman: [
              {
                question: "Why did you reopen the conference safe at 20:12?",
                answer:
                  "I wanted to verify a signature page before the morning call. I never took the files outside.",
              },
            ],
            ayesha: [
              {
                question: "Were all printed copies accounted for this morning?",
                answer:
                  "Yes, all three copies were still in the safe, though the top binder clip had been removed.",
              },
            ],
            farhan: [
              {
                question: "Could someone have hacked the archive remotely?",
                answer:
                  "Impossible—our digital vault showed zero read events after 18:00. Whoever leaked it used the paper copies.",
              },
            ],
          },
        },
      ],
      created_at: now,
      updated_at: now,
    },
  ];
}

function getDb() {
  if (!globalThis.__casemindMockDb) {
    const demoUsers = [
      {
        id: "11111111-1111-4111-8111-111111111111",
        email: "sherlock_m@users.casemind.invalid",
        password: "demo-password-1",
        username: "sherlock_m",
        display_name: "Detective Mercer",
      },
      {
        id: "22222222-2222-4222-8222-222222222222",
        email: "noir_vance@users.casemind.invalid",
        password: "demo-password-2",
        username: "noir_vance",
        display_name: "Inspector Vance",
      },
    ];

    globalThis.__casemindMockDb = {
      cases: createInitialCases(),
      users: [...demoUsers],
      profiles: demoUsers.map((u) => ({
        id: u.id,
        username: u.username,
        display_name: u.display_name,
        created_at: new Date().toISOString(),
      })),
      player_progress: [
        {
          id: 1,
          user_id: demoUsers[0].id,
          case_id: 1,
          variation_index: 0,
          outcome: "correct",
          status: "completed",
          elapsed_seconds: 142,
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          user_id: demoUsers[0].id,
          case_id: 2,
          variation_index: 0,
          outcome: "correct",
          status: "completed",
          elapsed_seconds: 198,
          created_at: new Date().toISOString(),
        },
        {
          id: 3,
          user_id: demoUsers[1].id,
          case_id: 1,
          variation_index: 1,
          outcome: "correct",
          status: "completed",
          elapsed_seconds: 175,
          created_at: new Date().toISOString(),
        },
      ],
      investigation_boards: [],
      nextProgressId: 4,
      nextBoardId: 1,
    };
  }

  return globalThis.__casemindMockDb;
}

export function encodeMockSession(user) {
  return Buffer.from(
    JSON.stringify({ id: user.id, email: user.email }),
    "utf-8"
  ).toString("base64url");
}

export function decodeMockSession(rawValue) {
  if (!rawValue || typeof rawValue !== "string") {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(rawValue, "base64url").toString("utf-8")
    );
    if (parsed && typeof parsed.id === "string" && typeof parsed.email === "string") {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

function projectRow(row, selectCols, db) {
  if (!selectCols || selectCols === "*") {
    return structuredClone(row);
  }

  const out = {};
  const parts = selectCols.split(",").map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.startsWith("profiles!inner(")) {
      const innerCols = part
        .slice("profiles!inner(".length, -1)
        .split(",")
        .map((s) => s.trim());
      const profile = db.profiles.find((p) => p.id === row.user_id);
      if (!profile) {
        return null;
      }
      const projectedProfile = {};
      for (const col of innerCols) {
        projectedProfile[col] = profile[col];
      }
      out.profiles = projectedProfile;
    } else if (part in row) {
      out[part] = structuredClone(row[part]);
    }
  }

  return out;
}

function createQueryBuilder(tableName) {
  const db = getDb();
  const state = {
    action: "select",
    selectCols: "*",
    filters: [],
    orderCol: null,
    orderAsc: true,
    limitCount: null,
    payload: null,
    singleMode: null,
  };

  const execute = async () => {
    const table = db[tableName];
    if (!Array.isArray(table)) {
      return { data: null, error: { message: `Unknown table: ${tableName}` } };
    }

    const matches = (row) =>
      state.filters.every((filter) => {
        if (filter.type === "eq") {
          return row[filter.col] === filter.val;
        }
        if (filter.type === "in") {
          return filter.vals.includes(row[filter.col]);
        }
        return true;
      });

    if (state.action === "insert") {
      const items = Array.isArray(state.payload)
        ? state.payload
        : [state.payload];
      const inserted = [];

      for (const item of items) {
        const now = new Date().toISOString();
        let newRow;

        if (tableName === "profiles") {
          if (table.some((p) => p.username === item.username)) {
            return {
              data: null,
              error: {
                code: "23505",
                message: "duplicate key value violates unique constraint",
              },
            };
          }
          newRow = { created_at: now, ...structuredClone(item) };
        } else if (tableName === "player_progress") {
          newRow = {
            id: db.nextProgressId++,
            created_at: now,
            status: "completed",
            ...structuredClone(item),
          };
        } else if (tableName === "investigation_boards") {
          newRow = {
            id: db.nextBoardId++,
            status: "active",
            discovered_ids: [],
            positions: {},
            connections: [],
            notes: [],
            created_at: now,
            updated_at: now,
            ...structuredClone(item),
          };
        } else if (tableName === "cases") {
          newRow = {
            status: "published",
            created_at: now,
            updated_at: now,
            ...structuredClone(item),
          };
        } else {
          newRow = { created_at: now, ...structuredClone(item) };
        }

        table.push(newRow);
        inserted.push(projectRow(newRow, state.selectCols, db));
      }

      if (state.singleMode === "single") {
        return { data: inserted[0] ?? null, error: null };
      }
      if (state.singleMode === "maybeSingle") {
        return { data: inserted[0] ?? null, error: null };
      }
      return { data: inserted, error: null };
    }

    if (state.action === "update") {
      const updated = [];
      for (let i = 0; i < table.length; i += 1) {
        if (matches(table[i])) {
          table[i] = { ...table[i], ...structuredClone(state.payload) };
          updated.push(projectRow(table[i], state.selectCols, db));
        }
      }

      if (state.singleMode === "single") {
        if (!updated.length) {
          return { data: null, error: { message: "No rows updated" } };
        }
        return { data: updated[0], error: null };
      }
      if (state.singleMode === "maybeSingle") {
        return { data: updated[0] ?? null, error: null };
      }
      return { data: updated, error: null };
    }

    if (state.action === "delete") {
      const deleted = [];
      for (let i = table.length - 1; i >= 0; i -= 1) {
        if (matches(table[i])) {
          const [removed] = table.splice(i, 1);
          deleted.unshift(projectRow(removed, state.selectCols, db));
        }
      }

      if (state.singleMode === "maybeSingle") {
        return { data: deleted[0] ?? null, error: null };
      }
      if (state.singleMode === "single") {
        return { data: deleted[0] ?? null, error: null };
      }
      return { data: deleted, error: null };
    }

    let rows = table.filter(matches);

    if (state.orderCol) {
      const col = state.orderCol;
      const dir = state.orderAsc ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        if (a[col] < b[col]) return -1 * dir;
        if (a[col] > b[col]) return 1 * dir;
        return 0;
      });
    }

    if (state.limitCount !== null) {
      rows = rows.slice(0, state.limitCount);
    }

    const projected = rows
      .map((row) => projectRow(row, state.selectCols, db))
      .filter((row) => row !== null);

    if (state.singleMode === "single") {
      if (projected.length !== 1) {
        return { data: null, error: { message: "Row not found" } };
      }
      return { data: projected[0], error: null };
    }

    if (state.singleMode === "maybeSingle") {
      return { data: projected[0] ?? null, error: null };
    }

    return { data: projected, error: null };
  };

  const builder = {
    select(cols = "*") {
      state.selectCols = cols;
      return builder;
    },
    insert(payload) {
      state.action = "insert";
      state.payload = payload;
      return builder;
    },
    update(payload) {
      state.action = "update";
      state.payload = payload;
      return builder;
    },
    delete() {
      state.action = "delete";
      return builder;
    },
    eq(col, val) {
      state.filters.push({ type: "eq", col, val });
      return builder;
    },
    in(col, vals) {
      state.filters.push({ type: "in", col, vals });
      return builder;
    },
    order(col, options = {}) {
      state.orderCol = col;
      state.orderAsc = options.ascending !== false;
      return builder;
    },
    limit(count) {
      state.limitCount = count;
      return builder;
    },
    single() {
      state.singleMode = "single";
      return execute();
    },
    maybeSingle() {
      state.singleMode = "maybeSingle";
      return execute();
    },
    then(onFulfilled, onRejected) {
      return execute().then(onFulfilled, onRejected);
    },
  };

  return builder;
}

export function createMockServerClient({ cookieStore, isHttps = false } = {}) {
  const db = getDb();

  return {
    from(tableName) {
      return createQueryBuilder(tableName);
    },
    auth: {
      async getUser() {
        const raw = cookieStore?.get(MOCK_SESSION_COOKIE)?.value;
        const session = decodeMockSession(raw);

        if (!session) {
          return { data: { user: null }, error: null };
        }

        const existing = db.users.find((u) => u.id === session.id);
        return {
          data: {
            user: {
              id: session.id,
              email: existing?.email ?? session.email,
            },
          },
          error: null,
        };
      },
      async signInWithPassword({ email, password }) {
        const user = db.users.find(
          (u) => u.email === email && u.password === password
        );

        if (!user) {
          return {
            data: { user: null },
            error: { message: "Invalid login credentials" },
          };
        }

        try {
          cookieStore?.set(
            MOCK_SESSION_COOKIE,
            encodeMockSession(user),
            applyIframeCookieOptions(
              {
                httpOnly: true,
                secure: isHttps,
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 60 * 24 * 7,
              },
              isHttps
            )
          );
        } catch {
          // Ignore cookie errors in read-only contexts.
        }

        return {
          data: { user: { id: user.id, email: user.email } },
          error: null,
        };
      },
      async signOut() {
        try {
          cookieStore?.set(
            MOCK_SESSION_COOKIE,
            "",
            applyIframeCookieOptions(
              {
                httpOnly: true,
                secure: isHttps,
                sameSite: "lax",
                path: "/",
                maxAge: 0,
              },
              isHttps
            )
          );
        } catch {
          // Ignore cookie errors in read-only contexts.
        }

        return { error: null };
      },
    },
  };
}

export function createMockAdminClient() {
  const db = getDb();

  return {
    from(tableName) {
      return createQueryBuilder(tableName);
    },
    auth: {
      admin: {
        async createUser({ email, password }) {
          if (db.users.some((u) => u.email === email)) {
            return {
              data: { user: null },
              error: { message: "User already registered" },
            };
          }

          const newUser = {
            id: randomUUID(),
            email,
            password,
          };

          db.users.push(newUser);

          return {
            data: { user: { id: newUser.id, email: newUser.email } },
            error: null,
          };
        },
        async deleteUser(userId) {
          db.users = db.users.filter((u) => u.id !== userId);
          db.profiles = db.profiles.filter((p) => p.id !== userId);
          return { data: {}, error: null };
        },
      },
    },
  };
}
