import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";
import { condo, home, sponsor } from "./fixtures";

const originalFetch = globalThis.fetch;

function json(data: unknown): Response {
  return { ok: true, json: async () => data } as Response;
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.localStorage.clear();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("search updates the URL, shows the new results and announces the count", async () => {
  const user = userEvent.setup();
  globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input), window.location.href);
    if (url.pathname === "/api/sponsors") return json(sponsor);
    return json(url.searchParams.get("propertyType") === "condo" ? [condo] : [home, condo]);
  });
  render(<App />);

  expect(screen.getByRole("status")).toHaveTextContent("Loading properties.");
  await screen.findByRole("link", { name: home.title });
  await user.selectOptions(screen.getByRole("combobox", { name: "Property type" }), "condo");

  await waitFor(() => {
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 property matching your filters.");
  });
  expect(window.location.search).toBe("?propertyType=condo");
  expect(screen.getByRole("link", { name: condo.title })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: home.title })).not.toBeInTheDocument();
});

test("the search distinguishes an empty result from a network failure", async () => {
  const user = userEvent.setup();
  let fail = true;
  globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
    if (String(input) === "/api/sponsors") return json(sponsor);
    if (fail) throw new Error("Network unavailable");
    return json([]);
  });
  render(<App />);

  const retry = await screen.findByRole("button", { name: "Try again" });
  expect(screen.getByRole("status")).toHaveTextContent("Could not load properties.");
  fail = false;
  await user.click(retry);

  await waitFor(() => {
    expect(screen.getByRole("status")).toHaveTextContent("No properties match your filters.");
  });
});
