import { render } from "@testing-library/react";
import { PropertyDetails } from "../src/components/PropertyDetails";
import { home } from "./fixtures";

test("closes the details dialog when the selected property is cleared", () => {
  const onClose = jest.fn();
  const { container, rerender } = render(
    <PropertyDetails property={null} onClose={onClose} />,
  );
  const dialog = container.querySelector("dialog")!;

  dialog.showModal = jest.fn(() => { dialog.open = true; });
  dialog.close = jest.fn(() => { dialog.open = false; });

  rerender(<PropertyDetails property={home} onClose={onClose} />);
  expect(dialog.open).toBe(true);

  rerender(<PropertyDetails property={null} onClose={onClose} />);
  expect(dialog.close).toHaveBeenCalledTimes(1);
  expect(dialog.open).toBe(false);
});
