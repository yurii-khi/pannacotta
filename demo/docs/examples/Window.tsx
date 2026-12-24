import { useState } from "react";
import { Button, WindowDots, WindowFrame } from "pannacotta";

export function Example() {
  const [last, setLast] = useState("nothing yet");
  const dot = (label: string) => ({
    label,
    onClick: () => setLast(label),
  });

  return (
    <WindowFrame
      title="Glaze recipes"
      controls={
        <WindowDots
          close={dot("Close")}
          minimize={dot("Minimise")}
          zoom={dot("Zoom")}
        />
      }
      actions={
        <Button size="sm" onClick={() => setLast("Share")}>
          Share
        </Button>
      }
    >
      <p role="status">Last pressed: {last}</p>
    </WindowFrame>
  );
}
