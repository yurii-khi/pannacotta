import { Avatar } from "pannacotta";
import portrait from "../portrait.svg";

export function Example() {
  return (
    <>
      <Avatar initials="IR" label="Ines Roy" />
      <Avatar initials="TB" label="Tomas Berg" src={portrait} />
      <Avatar
        initials="LO"
        label="Lena Ortiz"
        className="size-12 text-pc-body"
      />
    </>
  );
}
