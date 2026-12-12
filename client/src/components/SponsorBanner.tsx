import { useId } from "react";
import type { Sponsor } from "../../../shared/types";

function sponsorLink(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    return undefined;
  }
}

export function SponsorBanner({ sponsor }: { sponsor: Sponsor }) {
  const headingId = useId();
  const disclosureId = useId();
  const link = sponsorLink(sponsor.targetUrl);

  return (
    <aside className="sponsor-banner" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-center gap-4">
        <img src={sponsor.logoUrl} alt={sponsor.logoAlt} className="h-16 w-16 rounded-md object-cover" />
        <div>
          <p id={disclosureId} className="font-bold text-evergreen">Sponsored</p>
          <h2 id={headingId}>{sponsor.businessName}</h2>
          <p className="muted">{sponsor.headline}</p>
          {link && <a href={link} aria-describedby={disclosureId}>{sponsor.ctaText}</a>}
        </div>
      </div>
    </aside>
  );
}
