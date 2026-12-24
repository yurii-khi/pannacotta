import { Button, toast } from "pannacotta";

const undo = {
  label: "Undo",
  onClick: () => toast({ title: "Order restored" }),
};

const messages = [
  { title: "Draft saved", severity: "success" },
  { title: "Storage almost full", severity: "warning" },
  {
    title: "Upload failed",
    description: "The file is larger than 10 MB.",
    severity: "danger",
  },
  { title: "Order archived", action: undo },
] as const;

export function Example() {
  return messages.map((message) => (
    <Button key={message.title} onClick={() => toast(message)}>
      {message.title}
    </Button>
  ));
}
