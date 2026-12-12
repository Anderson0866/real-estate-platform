import cors from "cors";
import express from "express";
import { Pool } from "pg";
import type { Property, Sponsor } from "../../shared/types";

const app = express();
const port = Number(process.env.PORT ?? 5000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors());
app.use(express.json());

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "healthy", database: "connected" });
  } catch {
    res.status(503).json({ status: "unhealthy", database: "unavailable" });
  }
});

app.get("/api/properties", async (req, res) => {
  const { minPrice, propertyType } = req.query;
  const filters: string[] = [];
  const values: (string | number)[] = [];

  if (minPrice !== undefined) {
    if (typeof minPrice !== "string" || !/^\d+$/.test(minPrice) ||
        !Number.isSafeInteger(Number(minPrice)) || Number(minPrice) > 2147483647) {
      return res.status(400).json({ error: "Enter a valid minimum price." });
    }
    values.push(Number(minPrice));
    filters.push(`price >= $${values.length}`);
  }

  if (propertyType !== undefined && propertyType !== "all") {
    if (typeof propertyType !== "string" ||
        !["single-family", "condo", "townhouse"].includes(propertyType)) {
      return res.status(400).json({ error: "Choose a valid property type." });
    }
    values.push(propertyType);
    filters.push(`property_type = $${values.length}`);
  }

  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  try {
    const result = await pool.query(
      `SELECT id, title, street, city, state, zip_code, price, bedrooms,
              bathrooms, square_feet, image_url, image_alt, property_type
       FROM properties ${where} ORDER BY id`,
      values,
    );

    const properties: Property[] = result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      address: {
        street: row.street,
        city: row.city,
        state: row.state,
        zipCode: row.zip_code,
      },
      price: row.price,
      bedrooms: row.bedrooms,
      bathrooms: Number(row.bathrooms),
      squareFeet: row.square_feet,
      imageUrl: row.image_url,
      imageAlt: row.image_alt,
      propertyType: row.property_type,
    }));

    return res.json(properties);
  } catch {
    return res.status(500).json({ error: "Could not load properties." });
  }
});

app.get("/api/sponsors", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, business_name, headline, cta_text, target_url, logo_url, logo_alt
       FROM sponsors ORDER BY id LIMIT 1`,
    );
    const row = rows[0];

    if (!row) {
      return res.status(404).json({ message: "No sponsor available." });
    }

    const sponsor: Sponsor = {
      id: row.id,
      businessName: row.business_name,
      headline: row.headline,
      ctaText: row.cta_text,
      targetUrl: row.target_url,
      logoUrl: row.logo_url,
      logoAlt: row.logo_alt,
    };

    return res.json(sponsor);
  } catch {
    return res.status(500).json({ error: "Could not load the sponsor." });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`API listening on port ${port}`);
});
