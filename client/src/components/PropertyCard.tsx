import type { MouseEvent } from "react";
import type { Property } from "../../../shared/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number) {
  return currency.format(price);
}

type Props = {
  property: Property;
  saved: boolean;
  onFavorite: () => void;
  onDetails: (trigger: HTMLAnchorElement) => void;
};

export function PropertyCard({ property, saved, onFavorite, onDetails }: Props) {
  const headingId = `title-${property.id}`;
  const { street, city, state, zipCode } = property.address;

  function openDetails(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    onDetails(event.currentTarget);
  }

  return (
    <article className="property-card" aria-labelledby={headingId}>
      <img src={property.imageUrl} alt={property.imageAlt} className="property-image" />
      <div className="p-5">
        <p className="price">{formatPrice(property.price)}</p>
        <h3 id={headingId}>
          <a className="property-link" href="#property-details" aria-haspopup="dialog" onClick={openDetails}>
            {property.title}
          </a>
        </h3>
        <p className="muted mt-2">{street}, {city}, {state} {zipCode}</p>
        <p className="muted mt-2">
          {property.bedrooms} beds, {property.bathrooms} baths, {property.squareFeet.toLocaleString("en-US")} sq ft
        </p>
        <button
          type="button"
          className="button secondary favorite mt-4"
          aria-label={`Save property: ${property.title}`}
          aria-pressed={saved}
          onClick={onFavorite}
        >
          {saved && <span aria-hidden="true">✓ </span>}Save property
        </button>
      </div>
    </article>
  );
}
