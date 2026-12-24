import { TextField } from "pannacotta";

export default function TextFieldExample() {
  return (
    <div data-inspect="TextField">
      <TextField required label="Bike" description="Colour and kind." defaultValue="Red tandem" />
    </div>
  );
}
