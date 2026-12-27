import { TextField } from "pannacotta";

export default function TextFieldExample() {
  return (
    <div data-inspect="TextField/example">
      <TextField required label="Bike" description="Colour and kind." defaultValue="Red tandem" />
    </div>
  );
}
