import { ProgressBar } from "pannacotta";

export default function ProgressBarExample() {
  return (
    <div data-inspect="ProgressBar/example">
      <ProgressBar
        segmented
        label="Stands in use"
        value={2}
        max={4}
        aria-valuetext="2 of 4 stands"
      />
    </div>
  );
}
