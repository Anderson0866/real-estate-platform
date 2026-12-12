import { useEffect, useRef } from "react";
import type { Property } from "../../../shared/types";
import { formatPrice } from "./PropertyCard";

type Props = {
  property: Property | null;
  onClose: () => void;
};

export function PropertyDetails({ property, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    if (property && !element.open) element.showModal();
    if (!property && element.open) element.close();
  }, [property]);

  return (
    <dialog id="property-details" ref={dialog} aria-labelledby="details-title" onClose={onClose}>
      {property && (
        <div className="p-6">
          <h2 id="details-title">{property.title}</h2>
          <p className="price mt-2">{formatPrice(property.price)}</p>
          <p className="mt-2">
            {property.address.street}, {property.address.city}, {property.address.state} {property.address.zipCode}
          </p>
          <p className="mt-2">
            {property.bedrooms} bedrooms, {property.bathrooms} bathrooms, {property.squareFeet.toLocaleString("en-US")} sq ft
          </p>
          <button
            type="button"
            className="button primary mt-5"
            onClick={() => dialog.current?.close()}
            onKeyDown={(event) => {
              // This is the dialog's only interactive control.
              if (event.key === "Tab") event.preventDefault();
            }}
          >
            Close details
          </button>
        </div>
      )}
    </dialog>
  );
}
