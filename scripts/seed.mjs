// Populates a few sample banners and products so the storefront isn't
// empty after first deploy. Run with: npm run seed
// Requires .env.local to be set up first (NEXT_PUBLIC_SUPABASE_URL +
// SUPABASE_SERVICE_ROLE_KEY).
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
    );
    process.exit(1);
  }

  console.log("Seeding banners…");
  await supabase.from("banners").insert([
    {
      title: "Summer Collection",
      subtitle: "Beach-inspired luxury for golden days",
      cta_label: "Shop Summer",
      cta_href: "/collections/summer-collection",
      media_url: null,
      sort_order: 1,
      is_active: true,
    },
    {
      title: "Black Pearl Collection",
      subtitle: "Dark luxury. Victorian elegance. Gothic glamour.",
      cta_label: "Enter the Black Pearl",
      cta_href: "/black-pearl",
      badge_text: "New",
      media_url: null,
      sort_order: 2,
      is_active: true,
    },
  ]);

  const { data: categories } = await supabase.from("categories").select("id, slug");
  const { data: collections } = await supabase.from("collections").select("id, slug");

  const ringCat = categories?.find((c) => c.slug === "rings")?.id;
  const summerCol = collections?.find((c) => c.slug === "summer-collection")?.id;
  const blackPearlCol = collections?.find((c) => c.slug === "black-pearl-collection")?.id;

  console.log("Seeding sample products…");
  const { data: product1 } = await supabase
    .from("products")
    .insert({
      sku: "SS-DEMO-001",
      name: "Golden Wave Ring",
      slug: "golden-wave-ring",
      description:
        "A delicate gold-plated ring inspired by ocean currents, designed to catch the light with every movement.",
      material: "Gold-plated brass",
      gender: "women",
      price: 45,
      quantity_available: 12,
      is_featured: true,
      is_best_seller: true,
      images: [],
    })
    .select("id")
    .single();

  const { data: product2 } = await supabase
    .from("products")
    .insert({
      sku: "SS-DEMO-002",
      name: "Midnight Tide Choker",
      slug: "midnight-tide-choker",
      description:
        "Black pearls set in tarnished silver — dark luxury for the Black Pearl universe.",
      material: "Sterling silver, black freshwater pearl",
      gender: "unisex",
      price: 120,
      quantity_available: 2,
      is_gothic: true,
      is_new_arrival: true,
      images: [],
    })
    .select("id")
    .single();

  if (product1 && ringCat) {
    await supabase.from("product_categories").insert({ product_id: product1.id, category_id: ringCat });
  }
  if (product1 && summerCol) {
    await supabase.from("product_collections").insert({ product_id: product1.id, collection_id: summerCol });
  }
  if (product2 && blackPearlCol) {
    await supabase.from("product_collections").insert({ product_id: product2.id, collection_id: blackPearlCol });
  }

  console.log("Done! Visit your site to see the seeded content.");
}

main();
