import { Avatar, ProgressBar, Skeleton, Spinner } from "../src";
import { Section } from "./Section";

const portrait = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#8a9bb8"/><circle cx="32" cy="26" r="12" fill="#e6e0d6"/><rect x="12" y="42" width="40" height="30" rx="20" fill="#e6e0d6"/></svg>',
)}`;

export function ProgressSection() {
  return (
    <Section title="Loading and progress">
      <div className="grid gap-4 sm:grid-cols-2">
        <p className="flex items-center gap-2 text-pc-fg-muted">
          <Spinner /> Loading orders…
        </p>
        <Spinner label="Loading" className="size-6 text-pc-primary" />
        <div aria-busy="true" className="grid gap-1">
          <Skeleton className="w-2/5" />
          <Skeleton />
          <Skeleton className="w-3/4" />
        </div>
        <Skeleton className="h-16 rounded-pc-lg" />
        <ProgressBar label="Uploading photos" value={40} aria-valuetext="4 of 10 photos" />
        <ProgressBar label="Profile strength" segmented value={3} max={5} />
        <div className="flex items-center gap-2">
          <Avatar label="Grace Hopper" initials="GH" src={portrait} />
          <Avatar label="Ada Lovelace" initials="AL" src="/missing-avatar.png" />
          <Avatar initials="CB" className="size-10 text-pc-body" />
          <span>Charles Babbage</span>
        </div>
      </div>
    </Section>
  );
}
