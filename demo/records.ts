export type ArchiveRecord = {
  reference: string;
  title: string;
  date: string;
  pages: number;
  shelf: string;
  restricted: boolean;
};

type Entries = {
  count: number;
  from: string;
  everyDays: number;
  title: (index: number, date: Date) => string;
};

export type Series = {
  id: string;
  label: string;
  code: string;
  branches?: Series[];
  entries?: Entries;
  failsOnce?: boolean;
};

const month = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const monthly = (label: string) => (_: number, date: Date) => `${label}, ${month.format(date)}`;

const yearly = (label: string) => (_: number, date: Date) => `${label}, ${date.getUTCFullYear()}`;

const pairs = (first: string[], join: string, second: string[]) => (index: number) =>
  `${first[index % first.length]}${join}${second[(index + 2 * Math.floor(index / first.length)) % second.length]}`;

const cycle = (titles: string[]) => (index: number) => titles[index % titles.length] ?? "";

const correspondents = [
  "the pilot station",
  "the lighthouse keeper",
  "the dredging contractor",
  "the ship chandlers",
  "the lifeboat secretary",
  "the railway goods office",
  "the harbour surgeon",
  "the net makers",
];

const matters = [
  "the north channel",
  "storm damage to the east mole",
  "mooring fees",
  "the fog bell",
  "a berth for the mail steamer",
  "ballast left on the quay",
  "the new weighbridge",
  "lamps on the fish market steps",
  "the winter ferry",
];

const places = [
  "the east mole",
  "the north basin",
  "the customs shed",
  "the swing bridge",
  "the dry dock",
  "the lifeboat slip",
  "the fish market",
];

const ships = ["Marigold", "Fair Wind", "Anna Louise", "Tern", "Good Intent", "Cormorant", "Ebba"];

const letters = (direction: string) =>
  pairs(
    correspondents.map((name) => `${direction} ${name}`),
    ", about ",
    matters,
  );

export const archive: Series[] = [
  {
    id: "commission",
    label: "Harbour Commission",
    code: "SH/1",
    branches: [
      {
        id: "minutes",
        label: "Minutes",
        code: "SH/1/1",
        entries: { count: 96, from: "1866-01-09", everyDays: 91, title: monthly("Minutes") },
      },
      {
        id: "correspondence",
        label: "Correspondence",
        code: "SH/1/2",
        branches: [
          {
            id: "received",
            label: "Letters received",
            code: "SH/1/2/1",
            entries: { count: 148, from: "1871-02-03", everyDays: 37, title: letters("From") },
          },
          {
            id: "sent",
            label: "Letters sent",
            code: "SH/1/2/2",
            entries: { count: 112, from: "1871-03-11", everyDays: 48, title: letters("To") },
          },
          {
            id: "arabic",
            label: "Letters in Arabic",
            code: "SH/1/2/3",
            entries: {
              count: 21,
              from: "1889-05-20",
              everyDays: 64,
              title: cycle([
                "رسالة من ربان السفينة",
                "قائمة البضائع",
                "تصريح بالدخول إلى الميناء",
                "إيصال رسوم الرسو",
                "شكوى من التجار",
                "عقد نقل البضائع",
                "جدول مواعيد السفن",
              ]),
            },
          },
        ],
      },
      {
        id: "plans",
        label: "Plans and charts",
        code: "SH/1/3",
        entries: {
          count: 63,
          from: "1868-08-14",
          everyDays: 118,
          title: pairs(["Site plan", "Section", "Elevation", "Sounding chart"], " of ", places),
        },
      },
    ],
  },
  {
    id: "shipping",
    label: "Shipping registers",
    code: "SH/2",
    branches: [
      {
        id: "arrivals",
        label: "Arrivals",
        code: "SH/2/1",
        entries: { count: 180, from: "1874-01-31", everyDays: 30.44, title: monthly("Arrivals") },
      },
      {
        id: "departures",
        label: "Departures",
        code: "SH/2/2",
        entries: { count: 180, from: "1874-01-31", everyDays: 30.44, title: monthly("Departures") },
      },
      {
        id: "crews",
        label: "Crew lists",
        code: "SH/2/3",
        entries: {
          count: 84,
          from: "1877-04-02",
          everyDays: 72,
          title: pairs(
            ["Crew of the brig", "Crew of the schooner", "Crew of the ketch"],
            " ",
            ships,
          ),
        },
      },
    ],
  },
  {
    id: "customs",
    label: "Customs House",
    code: "SH/3",
    failsOnce: true,
    branches: [
      {
        id: "tariffs",
        label: "Tariff books",
        code: "SH/3/1",
        entries: { count: 31, from: "1860-04-01", everyDays: 365.25, title: yearly("Tariff book") },
      },
      {
        id: "seizures",
        label: "Goods held",
        code: "SH/3/2",
        entries: {
          count: 47,
          from: "1869-10-18",
          everyDays: 133,
          title: pairs(
            ["Tobacco held from the", "Spirits held from the", "Tea held from the"],
            " ",
            ships,
          ),
        },
      },
    ],
  },
  {
    id: "lights",
    label: "Lighthouse service",
    code: "SH/4",
    branches: [
      {
        id: "logs",
        label: "Keepers’ logs",
        code: "SH/4/1",
        entries: {
          count: 120,
          from: "1880-01-01",
          everyDays: 91.3,
          title: monthly("Keeper’s log"),
        },
      },
      {
        id: "repairs",
        label: "Repairs",
        code: "SH/4/2",
        entries: {
          count: 38,
          from: "1882-06-07",
          everyDays: 141,
          title: pairs(["Estimate", "Invoice", "Inspection report"], " for ", [
            "the lantern glass",
            "the gallery rail",
            "the fog bell",
            "the oil store",
          ]),
        },
      },
    ],
  },
  {
    id: "photographs",
    label: "Photographs",
    code: "SH/5",
    branches: [
      {
        id: "plates",
        label: "Glass plates",
        code: "SH/5/1",
        entries: {
          count: 72,
          from: "1891-07-22",
          everyDays: 55,
          title: pairs(["View", "Low tide view", "Winter view", "Morning view"], " of ", places),
        },
      },
      {
        id: "prints",
        label: "Loose prints",
        code: "SH/5/2",
        entries: { count: 0, from: "1900-01-01", everyDays: 1, title: yearly("Print") },
      },
    ],
  },
];

const dayInMs = 86_400_000;

function entriesOf({ code, entries }: Series): ArchiveRecord[] {
  if (!entries) return [];
  return Array.from({ length: entries.count }, (_, index) => {
    const date = new Date(Date.parse(entries.from) + index * entries.everyDays * dayInMs);
    return {
      reference: `${code}/${String(index + 1).padStart(3, "0")}`,
      title: entries.title(index, date),
      date: date.toISOString().slice(0, 10),
      pages: ((index * 7) % 23) + 1,
      shelf: `Bay ${(index % 9) + 1}, box ${Math.floor(index / 6) + 1}`,
      restricted: index % 11 === 4,
    };
  });
}

export function recordsOf(series: Series): ArchiveRecord[] {
  return series.branches?.flatMap(recordsOf) ?? entriesOf(series);
}

export function countOf(series: Series): number {
  return (
    series.branches?.reduce((sum, branch) => sum + countOf(branch), 0) ?? series.entries?.count ?? 0
  );
}

export function findSeries(id: string, within = archive): Series | undefined {
  for (const series of within) {
    const found = series.id === id ? series : findSeries(id, series.branches ?? []);
    if (found) return found;
  }
  return undefined;
}
