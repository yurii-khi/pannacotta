import { useState } from "react";
import { Button, ProgressBar } from "pannacotta";

export function Example() {
  const [step, setStep] = useState(2);

  return (
    <>
      <ProgressBar label="Uploading photos" value={64} />
      <ProgressBar
        label="Checkout"
        segmented
        max={4}
        value={step}
        aria-valuetext={`Step ${step} of 4`}
      />
      <Button
        className="justify-self-start"
        size="sm"
        onClick={() => setStep((step % 4) + 1)}
      >
        Next step
      </Button>
    </>
  );
}
