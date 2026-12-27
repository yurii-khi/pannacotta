export type Status = "Booked in" | "On the stand" | "Ready";

export type Repair = {
  id: number;
  bike: string;
  job: string;
  due: string;
  mechanic: string;
  status: Status;
};

export const today = "2027-03-11";

export const me = "Nora Lind";

export const jobs = ["Puncture", "Brake bleed", "Gear tune", "Full service"];

export const firstRepairs: Repair[] = [
  {
    id: 1,
    bike: "Cargo bike",
    job: "Brake bleed",
    due: "2027-03-10",
    mechanic: "Tomas Berg",
    status: "On the stand",
  },
  {
    id: 2,
    bike: "Steel tourer",
    job: "New chain",
    due: "2027-03-11",
    mechanic: me,
    status: "On the stand",
  },
  { id: 3, bike: "Road bike", job: "Wheel true", due: "2027-03-11", mechanic: me, status: "Ready" },
  {
    id: 4,
    bike: "Kids’ bike",
    job: "Puncture",
    due: "2027-03-11",
    mechanic: "Tomas Berg",
    status: "Ready",
  },
  {
    id: 5,
    bike: "Folding bike",
    job: "Hub gear service",
    due: "2027-03-12",
    mechanic: me,
    status: "Booked in",
  },
  {
    id: 6,
    bike: "City bike",
    job: "Dynamo light",
    due: "2027-03-15",
    mechanic: "Tomas Berg",
    status: "Booked in",
  },
];

const day = 86_400_000;
const dayName = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function daysFromToday(due: string) {
  return Math.round((Date.parse(due) - Date.parse(today)) / day);
}

export function addDays(count: number) {
  return new Date(Date.parse(today) + count * day).toISOString().slice(0, 10);
}

export function dueLabel(due: string) {
  const days = daysFromToday(due);
  if (days === -1) return "Yesterday";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return dayName.format(new Date(due));
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("");
}
