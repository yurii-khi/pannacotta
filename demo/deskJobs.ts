export const stages = ["Proofing", "Ready", "On press", "Finishing", "On hold"] as const;
export type Stage = (typeof stages)[number];

export const presses = ["Digital 1", "Digital 2", "Litho B2", "Letterpress"] as const;
export type Press = (typeof presses)[number] | "No press";
export const pressChoices: Press[] = ["No press", ...presses];

export const stocks = [
  "Silk 150 g",
  "Silk 300 g",
  "Uncoated 120 g",
  "Uncoated 300 g",
  "Kraft 280 g",
  "Cotton 600 g",
  "Matt label",
] as const;
export type Stock = (typeof stocks)[number];

export type Job = {
  id: string;
  name: string;
  client: string;
  stage: Stage;
  press: Press;
  quantity: number;
  width: number;
  height: number;
  stock: Stock;
  sides: 1 | 2;
  due: string;
};

const day = 86_400_000;

export const isoDate = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

export function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * day).toISOString().slice(0, 10);
}

function addWorkdays(date: string, days: number) {
  const step = Math.sign(days);
  let result = date;
  for (let left = Math.abs(days); left > 0;) {
    result = addDays(result, step);
    if (new Date(result).getUTCDay() % 6 !== 0) left -= 1;
  }
  return result;
}

const calendar = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function dueText(due: string, today: string) {
  if (due === today) return "Today";
  if (due === addDays(today, 1)) return "Tomorrow";
  if (due >= today) return calendar.format(new Date(due)).replace(",", "");
  const late = Math.round((Date.parse(today) - Date.parse(due)) / day);
  return late === 1 ? "1 day late" : `${late} days late`;
}

const seed: [
  name: string,
  client: string,
  stage: Stage,
  press: Press,
  quantity: number,
  size: [number, number],
  stock: Stock,
  sides: 1 | 2,
  due: number,
][] = [
  ["Lunch menu", "Juniper Café", "On press", "Digital 1", 120, [210, 297], "Silk 300 g", 2, 0],
  ["Wine list", "Juniper Café", "Proofing", "No press", 40, [148, 210], "Uncoated 300 g", 2, 4],
  [
    "Gallery map",
    "Saltmarsh Museum",
    "Ready",
    "Litho B2",
    6000,
    [420, 297],
    "Uncoated 120 g",
    2,
    2,
  ],
  [
    "Exhibition poster",
    "Saltmarsh Museum",
    "On press",
    "Litho B2",
    450,
    [420, 594],
    "Silk 150 g",
    1,
    1,
  ],
  [
    "Object labels",
    "Saltmarsh Museum",
    "Finishing",
    "Digital 2",
    320,
    [105, 74],
    "Matt label",
    1,
    -1,
  ],
  [
    "Private view invitation",
    "Saltmarsh Museum",
    "Ready",
    "Letterpress",
    200,
    [148, 105],
    "Cotton 600 g",
    1,
    3,
  ],
  [
    "Staff business cards",
    "Rowan Dental",
    "Ready",
    "Digital 1",
    1500,
    [85, 55],
    "Uncoated 300 g",
    2,
    1,
  ],
  [
    "Appointment cards",
    "Rowan Dental",
    "Finishing",
    "Digital 1",
    2000,
    [85, 55],
    "Uncoated 300 g",
    2,
    0,
  ],
  [
    "Aftercare leaflet",
    "Rowan Dental",
    "Proofing",
    "Digital 2",
    1000,
    [99, 210],
    "Silk 150 g",
    2,
    6,
  ],
  ["Beer mats", "Millstone Brewery", "Ready", "Litho B2", 8000, [94, 94], "Kraft 280 g", 2, 5],
  [
    "Pale ale labels",
    "Millstone Brewery",
    "On press",
    "Digital 2",
    4800,
    [90, 110],
    "Matt label",
    1,
    0,
  ],
  ["Porter labels", "Millstone Brewery", "Ready", "Digital 2", 2400, [90, 110], "Matt label", 1, 1],
  ["Tap badges", "Millstone Brewery", "On hold", "No press", 60, [80, 80], "Silk 300 g", 1, 7],
  [
    "Season brochure cover",
    "Tidewater Theatre",
    "Proofing",
    "Litho B2",
    3500,
    [420, 210],
    "Silk 300 g",
    2,
    8,
  ],
  ["Playbill", "Tidewater Theatre", "Finishing", "Litho B2", 2500, [210, 297], "Silk 150 g", 2, -2],
  [
    "Ticket wallets",
    "Tidewater Theatre",
    "Ready",
    "Digital 1",
    1200,
    [210, 99],
    "Uncoated 120 g",
    1,
    4,
  ],
  ["Foyer poster", "Tidewater Theatre", "Ready", "Litho B2", 80, [420, 594], "Silk 150 g", 1, 3],
  [
    "Reading record",
    "Oakhill School",
    "Proofing",
    "Digital 2",
    640,
    [148, 210],
    "Uncoated 120 g",
    2,
    9,
  ],
  [
    "Sports day programme",
    "Oakhill School",
    "On hold",
    "Digital 1",
    400,
    [297, 210],
    "Uncoated 120 g",
    2,
    6,
  ],
  [
    "Merit postcards",
    "Oakhill School",
    "Finishing",
    "Digital 2",
    750,
    [148, 105],
    "Silk 300 g",
    2,
    1,
  ],
  ["Bookmarks", "Harbour Books", "Ready", "Digital 1", 3000, [50, 180], "Uncoated 300 g", 2, 2],
  [
    "Reading group cards",
    "Harbour Books",
    "Proofing",
    "No press",
    250,
    [148, 105],
    "Uncoated 300 g",
    2,
    5,
  ],
  ["Window poster", "Harbour Books", "Finishing", "Digital 2", 25, [297, 420], "Silk 150 g", 1, -1],
  ["Loyalty cards", "North Bakery", "Ready", "Letterpress", 1000, [85, 55], "Kraft 280 g", 2, 3],
  ["Bread bag labels", "North Bakery", "On press", "Digital 1", 5000, [60, 60], "Matt label", 1, 0],
  ["Price tickets", "North Bakery", "Finishing", "Digital 1", 180, [74, 52], "Kraft 280 g", 1, 0],
  ["Seed packets", "Fern & Field", "Ready", "Litho B2", 9000, [160, 120], "Uncoated 120 g", 1, 6],
  [
    "Plant care cards",
    "Fern & Field",
    "Proofing",
    "Digital 2",
    1500,
    [105, 148],
    "Uncoated 300 g",
    2,
    4,
  ],
  ["Bouquet tags", "Larkspur Flowers", "Ready", "Letterpress", 600, [55, 90], "Cotton 600 g", 1, 2],
  [
    "Price list",
    "Larkspur Flowers",
    "On hold",
    "No press",
    100,
    [210, 297],
    "Uncoated 120 g",
    2,
    3,
  ],
  [
    "Compliment slips",
    "Linden Studio",
    "Ready",
    "Digital 2",
    500,
    [210, 99],
    "Uncoated 120 g",
    1,
    5,
  ],
  ["Letterheads", "Linden Studio", "Ready", "Litho B2", 2000, [210, 297], "Uncoated 120 g", 1, 7],
];

export const seedJobs = (today: string): Job[] =>
  seed.map(([name, client, stage, press, quantity, [width, height], stock, sides, due], index) => ({
    id: String(4182 + index),
    name,
    client,
    stage,
    press,
    quantity,
    width,
    height,
    stock,
    sides,
    due: addWorkdays(today, due),
  }));

const nextId = (jobs: Job[]) => Math.max(4181, ...jobs.map((job) => Number(job.id))) + 1;

export const blankJob = (jobs: Job[], today: string): Job => ({
  id: String(nextId(jobs)),
  name: "Untitled job",
  client: "",
  stage: "Proofing",
  press: "No press",
  quantity: 100,
  width: 210,
  height: 297,
  stock: "Silk 150 g",
  sides: 1,
  due: addWorkdays(today, 5),
});

export const copyJobs = (jobs: Job[], chosen: Job[]): Job[] =>
  chosen.map((job, index) => ({
    ...job,
    id: String(nextId(jobs) + index),
    name: `${job.name}, reprint`,
    stage: "Proofing",
  }));

const digital = { width: 450, height: 320 };

export const sheetSizes: Record<Press, { width: number; height: number }> = {
  "No press": digital,
  "Digital 1": digital,
  "Digital 2": digital,
  "Litho B2": { width: 720, height: 520 },
  Letterpress: { width: 380, height: 260 },
};

const margin = 10;
export const gutter = 4;

const fit = (sheet: number, piece: number) =>
  Math.max(0, Math.floor((sheet - 2 * margin + gutter) / (piece + gutter)));

export function sheetLayout({ press, width, height }: Pick<Job, "press" | "width" | "height">) {
  const sheet = sheetSizes[press];
  const [upright, turned] = [
    [width, height],
    [height, width],
  ].map(([across = 0, down = 0]) => ({
    across,
    down,
    columns: fit(sheet.width, across),
    rows: fit(sheet.height, down),
  })) as [Placement, Placement];
  const best = turned.columns * turned.rows > upright.columns * upright.rows ? turned : upright;
  return { sheet, ...best, perSheet: best.columns * best.rows };
}

type Placement = { across: number; down: number; columns: number; rows: number };

export function sheetCount(job: Job) {
  const { perSheet } = sheetLayout(job);
  return perSheet ? Math.ceil(job.quantity / perSheet) : 0;
}

type Source = { label: string; holds: (job: Job, today: string) => boolean };

const stageSources = Object.fromEntries(
  stages.map((stage) => [
    `stage:${stage}`,
    { label: stage, holds: (job: Job) => job.stage === stage },
  ]),
);

const pressSources = Object.fromEntries(
  presses.map((press) => [
    `press:${press}`,
    { label: press, holds: (job: Job) => job.press === press },
  ]),
);

export const sources: Record<string, Source> = {
  all: { label: "All jobs", holds: () => true },
  ...stageSources,
  week: { label: "Due in 7 days", holds: (job, today) => job.due <= addDays(today, 7) },
  late: { label: "Late", holds: (job, today) => job.due < today },
  today: { label: "Due today", holds: (job, today) => job.due === today },
  presses: { label: "All presses", holds: (job) => job.press !== "No press" },
  ...pressSources,
  unassigned: { label: "Needs a press", holds: (job) => job.press === "No press" },
};

export type SortKey = "id" | "name" | "client" | "stage" | "press" | "quantity" | "sheets" | "due";
export type Sort = { key: SortKey; descending: boolean };

const sortValues: Record<SortKey, (job: Job) => string | number> = {
  id: (job) => Number(job.id),
  name: (job) => job.name,
  client: (job) => job.client,
  stage: (job) => stages.indexOf(job.stage),
  press: (job) => pressChoices.indexOf(job.press),
  quantity: (job) => job.quantity,
  sheets: sheetCount,
  due: (job) => job.due,
};

const compare = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));

export function sortJobs(jobs: Job[], { key, descending }: Sort) {
  const value = sortValues[key];
  const direction = descending ? -1 : 1;
  return jobs.toSorted(
    (a, b) => direction * compare(value(a), value(b)) || compare(Number(a.id), Number(b.id)),
  );
}

export function matches(job: Job, query: string) {
  const text = [job.id, job.name, job.client, job.stock].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}
