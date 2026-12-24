import { Button, toast } from "pannacotta";

export default function ToastExample() {
  const show = () =>
    toast({
      title: "Ticket printed",
      description: "Hang it on the handlebar.",
      severity: "success",
    });

  return (
    <span data-inspect="toast" className="inline-flex rounded-full">
      <Button onClick={show}>Print ticket</Button>
    </span>
  );
}
