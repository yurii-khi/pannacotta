// @vitest-environment node
import { renderToString } from "react-dom/server";
import { Button, Checkbox, IconButton, Popover, toast, ToastProvider, Toolbar, Tooltip } from ".";

afterEach(() => toast.dismiss());

it("renders on the server, leaving pending toasts to the browser", () => {
  toast({ title: "Queued before hydration" });

  const html = renderToString(
    <ToastProvider>
      <Toolbar aria-label="Table">
        <Tooltip content="Add a row">
          <IconButton label="Add" icon={null} />
        </Tooltip>
        <Popover label="Filters" trigger={<Button>Filter</Button>}>
          <p>Filters</p>
        </Popover>
        <Checkbox>Only mine</Checkbox>
      </Toolbar>
    </ToastProvider>,
  );

  expect(html).toContain('role="toolbar"');
  expect(html).toContain('aria-label="Add"');
  expect(html).toContain(">Filter<");
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('aria-label="Notifications"');
  expect(html).not.toContain("Queued before hydration");
});
