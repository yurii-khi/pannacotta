import { useState } from "react";
import { Checkbox } from "pannacotta";

export function Example() {
  const [sat, setSat] = useState(true);
  const [sun, setSun] = useState(false);
  const setBoth = (open: boolean) => {
    setSat(open);
    setSun(open);
  };

  return (
    <>
      <Checkbox
        checked={sat && sun}
        indeterminate={sat !== sun}
        onChange={(event) => setBoth(event.target.checked)}
      >
        Weekend
      </Checkbox>
      <Checkbox checked={sat} onChange={() => setSat(!sat)}>
        Saturday
      </Checkbox>
      <Checkbox checked={sun} onChange={() => setSun(!sun)}>
        Sunday
      </Checkbox>
      <Checkbox disabled>Holidays</Checkbox>
      <Checkbox aria-invalid>I agree</Checkbox>
    </>
  );
}
