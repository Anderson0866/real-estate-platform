import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PropertyCard } from "../src/components/PropertyCard";
import { SearchFilters } from "../src/components/SearchFilters";
import { SponsorBanner } from "../src/components/SponsorBanner";
import { home, sponsor } from "./fixtures";

test("the property heading link and save button work independently by keyboard", async () => {
  const user = userEvent.setup();
  const onDetails = jest.fn();
  const onFavorite = jest.fn();
  const { rerender } = render(
    <PropertyCard property={home} saved={false} onDetails={onDetails} onFavorite={onFavorite} />,
  );

  expect(screen.getByRole("article", { name: home.title })).toBeInTheDocument();
  const link = screen.getByRole("link", { name: home.title });
  const button = screen.getByRole("button", { name: `Save property: ${home.title}` });

  await user.tab();
  expect(link).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(onDetails).toHaveBeenCalledWith(link);

  await user.tab();
  expect(button).toHaveFocus();
  await user.keyboard(" ");
  expect(onFavorite).toHaveBeenCalledTimes(1);
  expect(onDetails).toHaveBeenCalledTimes(1);

  rerender(<PropertyCard property={home} saved onDetails={onDetails} onFavorite={onFavorite} />);
  expect(button).toHaveAttribute("aria-pressed", "true");
});

test("filters have accessible labels and report changes", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  render(<SearchFilters filters={{ minPrice: "", propertyType: "all" }} onChange={onChange} priceError="" />);

  expect(screen.getByRole("textbox", { name: "Minimum price" })).toBeInTheDocument();
  await user.selectOptions(screen.getByRole("combobox", { name: "Property type" }), "condo");
  expect(onChange).toHaveBeenCalledWith({ minPrice: "", propertyType: "condo" });
});

test("the sponsor landmark identifies the ad and describes its link", () => {
  render(<SponsorBanner sponsor={sponsor} />);

  expect(screen.getByRole("complementary", { name: sponsor.businessName })).toBeInTheDocument();
  expect(screen.getByText("Sponsored")).toBeVisible();
  expect(screen.getByRole("link", { name: sponsor.ctaText })).toHaveAccessibleDescription("Sponsored");
});

test("an invalid sponsor destination leaves the disclosure visible", () => {
  render(<SponsorBanner sponsor={{ ...sponsor, targetUrl: "http://example.com/options" }} />);

  expect(screen.getByText("Sponsored")).toBeVisible();
  expect(screen.queryByRole("link", { name: sponsor.ctaText })).not.toBeInTheDocument();
});
