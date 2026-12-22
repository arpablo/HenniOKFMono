/**
 * What readers type into the search, and the pages that answer it: the set the
 * quality of the search is measured with (`search-quality.test.ts`). It runs
 * over the bundles of `examples/` and `manuals/`.
 *
 * The pages were chosen from the titles, descriptions and texts of the
 * bundles before the search was run with a question. `held` marks the
 * questions a change of the search was not tuned with.
 */

/**
 * - `words`: words as the page has them
 * - `inflected`: another form of the words of the page
 * - `misspelled`: a slip of the keyboard
 * - `synonym`: words the page does not use
 * - `question`: a whole sentence
 * - `cross-language`: a query in another language than the bundle
 */
export const KINDS = [
  "words",
  "inflected",
  "misspelled",
  "synonym",
  "question",
  "cross-language",
] as const;
export type Kind = (typeof KINDS)[number];

export type Question = {
  q: string;
  /** The language of the query. */
  lang: "en" | "de";
  kind: Kind;
  /** The bundle the question is about. */
  bundle: string;
  /** Every page that answers it, by its path in the bundle without `.md`. */
  pages: string[];
  held?: true;
};

const FINA = "fina-s1-scp";
const FINA_DE = "fina-s1-scp-de";
const DOCS = "okf-viewer-documentation";
const ACME = "okf-acme-retail";
const STACK = "okf-stackoverflow";

const CARE = "cleaning-and-care";
const HAZARDS = "safety/hazards";

export const QUESTIONS: Question[] = [
  ...of("en", "words", [
    ["descaling", FINA, [`${CARE}/descaling`]],
    ["api key", DOCS, ["admins/accounts-and-keys", "agents/connecting"]],
    [
      "gross margin",
      ACME,
      ["metrics/gross-margin", "computations/gross-margin-period", "policies/margin-standard"],
    ],
    ["accepted answer rate", STACK, ["references/metrics/accepted_answer_rate"], "held"],
    ["restore backup", DOCS, ["getting-started/updates-and-backups"], "held"],
  ]),
  ...of("de", "words", [
    ["Wasserhärte", FINA_DE, ["setup/determining-the-water-hardness"]],
    ["Milch aufschäumen", FINA_DE, ["operation/frothing-milk"]],
    ["Ersatzteile", FINA_DE, ["appendix/customer-service-and-spare-parts"]],
    ["Fehlermeldungen", FINA_DE, ["faults/error-messages"], "held"],
    ["Manometer", FINA_DE, ["operation/reading-the-pressure-gauge"], "held"],
  ]),
  ...of("en", "inflected", [
    ["descaled", FINA, [`${CARE}/descaling`]],
    ["cleaned daily", FINA, [`${CARE}/daily-cleaning`, `${CARE}/care-schedule`]],
    ["restoring backups", DOCS, ["getting-started/updates-and-backups"]],
    ["frothed milk", FINA, ["operation/frothing-milk"], "held"],
    ["rated pages", DOCS, ["users/ratings-and-favorites"], "held"],
  ]),
  ...of("de", "inflected", [
    ["entkalkt", FINA_DE, [`${CARE}/descaling`]],
    ["gereinigter Siebträger", FINA_DE, [`${CARE}/daily-cleaning`, `${CARE}/backflushing`]],
    ["aufgeschäumte Milch", FINA_DE, ["operation/frothing-milk"]],
    ["vorgewärmte Tasse", FINA_DE, ["operation/preheating-cups"], "held"],
    [
      "gefrorenes Wasser",
      FINA_DE,
      [`${HAZARDS}/frost-damage`, "appendix/transport-and-storage"],
      "held",
    ],
  ]),
  ...of("en", "misspelled", [
    ["desclaing", FINA, [`${CARE}/descaling`]],
    ["gaskit replacement", FINA, [`${CARE}/replacing-the-gasket-and-shower-screen`]],
    ["visiblity of bundles", DOCS, ["admins/who-sees-what"]],
    ["forgotten pasword", DOCS, ["users/account", "admins/accounts-and-keys"], "held"],
    ["temprature setting", FINA, ["operation/settings"], "held"],
  ]),
  ...of("de", "misspelled", [
    ["Entkalkn", FINA_DE, [`${CARE}/descaling`]],
    ["Waserhärte", FINA_DE, ["setup/determining-the-water-hardness"]],
    ["Brühgrupe bürsten", FINA_DE, [`${CARE}/brushing-the-group-head`]],
    ["Fehlermeldugen", FINA_DE, ["faults/error-messages"], "held"],
    [
      "Stromschlg",
      FINA_DE,
      [`${HAZARDS}/danger-to-life-from-electric-shock`, "safety/basic-safety-instructions"],
      "held",
    ],
  ]),
  ...of("en", "synonym", [
    ["limescale removal", FINA, [`${CARE}/descaling`]],
    ["throw away old machine", FINA, ["appendix/disposal"]],
    ["login", DOCS, ["users/account"]],
    ["repair service contact", FINA, ["appendix/customer-service-and-spare-parts"], "held"],
    ["safety warnings", DOCS, ["guests/hazards"], "held"],
  ]),
  ...of("de", "synonym", [
    ["Kalk entfernen", FINA_DE, [`${CARE}/descaling`]],
    ["Recycling Altgerät", FINA_DE, ["appendix/disposal"]],
    ["Maschine putzen", FINA_DE, [`${CARE}/daily-cleaning`, `${CARE}/care-schedule`]],
    ["Reparatur Hotline", FINA_DE, ["appendix/customer-service-and-spare-parts"], "held"],
    ["Druckanzeige", FINA_DE, ["operation/reading-the-pressure-gauge"], "held"],
  ]),
  ...of("en", "question", [
    [
      "How do I clean the machine every day?",
      FINA,
      [`${CARE}/daily-cleaning`, `${CARE}/care-schedule`],
    ],
    [
      "Why does my espresso taste sour?",
      FINA,
      ["operation/judging-the-espresso", "faults/troubleshooting", "operation/espresso-basics"],
    ],
    [
      "How do I connect Claude Code to the viewer?",
      DOCS,
      ["agents/connecting", "publishing/agents-and-plugins"],
    ],
    [
      "Can I use vinegar to descale the machine?",
      FINA,
      [`${HAZARDS}/damage-from-the-wrong-descaler`, `${CARE}/descaling`],
      "held",
    ],
    ["Which variables do I set to send e-mail?", DOCS, ["getting-started/settings"], "held"],
  ]),
  ...of("de", "question", [
    [
      "Wie oft muss ich die Maschine entkalken?",
      FINA_DE,
      [`${CARE}/descaling`, `${CARE}/care-schedule`, "setup/determining-the-water-hardness"],
    ],
    [
      "Warum kommt kein Kaffee aus der Maschine?",
      FINA_DE,
      ["faults/troubleshooting", "faults/error-messages"],
    ],
    [
      "Darf der Siebträger in die Spülmaschine?",
      FINA_DE,
      [`${CARE}/daily-cleaning`, `${HAZARDS}/damage-from-incorrect-cleaning`],
    ],
    [
      "Wie heiß muss das Wasser für den Espresso sein?",
      FINA_DE,
      ["operation/espresso-basics", "operation/settings"],
      "held",
    ],
    [
      "Wie lange muss die Maschine aufheizen?",
      FINA_DE,
      ["operation/switching-on-standby-and-off"],
      "held",
    ],
  ]),
  ...of("de", "cross-language", [
    ["Passwort vergessen", DOCS, ["users/account", "admins/accounts-and-keys"]],
    ["Datensicherung wiederherstellen", DOCS, ["getting-started/updates-and-backups"]],
    [
      "Umsatz eines Geschäftsjahres",
      ACME,
      ["computations/revenue-ytd", "metrics/revenue", "policies/revenue-recognition"],
    ],
    ["Kommentar beantworten", DOCS, ["users/comments", "admins/comments"], "held"],
    ["Wer darf welche Bundles sehen?", DOCS, ["admins/who-sees-what"], "held"],
  ]),
  ...of("en", "cross-language", [
    ["descaling", FINA_DE, [`${CARE}/descaling`]],
    [
      "scalding from steam",
      FINA_DE,
      [
        `${HAZARDS}/risk-of-scalding-from-steam`,
        `${HAZARDS}/risk-of-scalding-from-steam-and-hot-water`,
      ],
    ],
    ["spare parts", FINA_DE, ["appendix/customer-service-and-spare-parts"]],
    ["water hardness", FINA_DE, ["setup/determining-the-water-hardness"], "held"],
    ["error messages", FINA_DE, ["faults/error-messages"], "held"],
  ]),
];

type Row = [q: string, bundle: string, pages: string[], held?: "held"];

function of(lang: Question["lang"], kind: Kind, rows: Row[]): Question[] {
  return rows.map(([q, bundle, pages, held]) => ({
    q,
    lang,
    kind,
    bundle,
    pages,
    ...(held ? { held: true as const } : {}),
  }));
}
