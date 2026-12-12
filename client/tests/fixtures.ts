import type { Property, Sponsor } from "../../shared/types";

export const home: Property = {
  id: "test-home",
  title: "Garden House",
  address: { street: "12 Garden Lane", city: "Pasadena", state: "CA", zipCode: "91104" },
  price: 720000,
  bedrooms: 3,
  bathrooms: 2,
  squareFeet: 1500,
  imageUrl: "/house.jpg",
  imageAlt: "House with a low garden wall",
  propertyType: "single-family",
};

export const condo: Property = {
  ...home,
  id: "test-condo",
  title: "City Condo",
  propertyType: "condo",
};

export const sponsor: Sponsor = {
  id: "test-sponsor",
  businessName: "Demo Mortgage",
  headline: "View sample options.",
  ctaText: "View Options",
  targetUrl: "https://example.com/options",
  logoUrl: "/sponsor.jpg",
  logoAlt: "Demo Mortgage logo",
};
