import { useId } from "react";
import type { Property } from "../../../shared/types";

export type Filters = {
  minPrice: string;
  propertyType: "all" | Property["propertyType"];
};

export const propertyTypes = ["single-family", "condo", "townhouse"] as const;

type Props = {
  filters: Filters;
  onChange: (filters: Filters) => void;
  priceError: string;
};

export function SearchFilters({ filters, onChange, priceError }: Props) {
  const priceId = useId();
  const typeId = useId();
  const errorId = useId();

  return (
    <form aria-label="Property filters" className="filter-grid" onSubmit={(event) => event.preventDefault()}>
      <div>
        <label htmlFor={priceId}>Minimum price</label>
        <input
          id={priceId}
          name="minPrice"
          inputMode="numeric"
          placeholder="Any price"
          value={filters.minPrice}
          aria-invalid={priceError ? true : undefined}
          aria-describedby={priceError ? errorId : undefined}
          onChange={(event) => onChange({ ...filters, minPrice: event.currentTarget.value })}
        />
        {priceError && <p id={errorId} className="field-error">{priceError}</p>}
      </div>
      <div>
        <label htmlFor={typeId}>Property type</label>
        <select
          id={typeId}
          name="propertyType"
          value={filters.propertyType}
          onChange={(event) => {
            const type = event.currentTarget.value as Filters["propertyType"];
            onChange({ ...filters, propertyType: type });
          }}
        >
          <option value="all">All types</option>
          <option value="single-family">Single-family</option>
          <option value="condo">Condo</option>
          <option value="townhouse">Townhouse</option>
        </select>
      </div>
      <button type="button" className="button secondary" onClick={() => onChange({ minPrice: "", propertyType: "all" })}>
        Clear filters
      </button>
    </form>
  );
}
