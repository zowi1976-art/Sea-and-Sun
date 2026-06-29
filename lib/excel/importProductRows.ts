import { createAdminClient } from "@/lib/supabase/admin";
import type { ExcelProductRow, Gender, StockStatus } from "@/types";
import type { ParsedRowResult } from "./parseProductSheet";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeGender(input?: string): Gender {
  const v = (input ?? "").trim().toLowerCase();
  if (v === "women" || v === "woman" || v === "female") return "women";
  if (v === "men" || v === "man" || v === "male") return "men";
  return "unisex";
}

function normalizeStockStatus(
  input: string | undefined,
  quantity: number
): StockStatus {
  const v = (input ?? "").trim().toLowerCase();
  if (v === "sold out" || v === "sold_out" || quantity <= 0) return "sold_out";
  if (v === "low stock" || v === "low_stock" || quantity <= 2)
    return "low_stock";
  return "in_stock";
}

function splitList(input?: string): string[] {
  if (!input) return [];
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Resolves "Product Images" cell content into public URLs. Supports:
 *  - Full URLs (http/https) — used as-is
 *  - Bare filenames — assumed to already exist in the
 *    `product-images` Supabase Storage bucket, resolved to that
 *    bucket's public URL
 */
function resolveImageUrls(input: string | undefined, supabaseUrl: string): string[] {
  return splitList(input).map((entry) => {
    if (entry.startsWith("http://") || entry.startsWith("https://")) {
      return entry;
    }
    return `${supabaseUrl}/storage/v1/object/public/product-images/${entry}`;
  });
}

export interface ImportSummary {
  created: number;
  updated: number;
  archived: number;
  failed: { row: number; errors: string[] }[];
}

export async function importProductRows(
  rows: ParsedRowResult[],
  options: { archiveMissing: boolean; importedBy: string | null; filename: string }
): Promise<ImportSummary> {
  const supabase = createAdminClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const summary: ImportSummary = {
    created: 0,
    updated: 0,
    archived: 0,
    failed: [],
  };

  // Preload categories/collections once, matched case-insensitively by name.
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name");
  const { data: collections } = await supabase
    .from("collections")
    .select("id, name");

  const categoryByName = new Map(
    (categories ?? []).map((c) => [c.name.toLowerCase(), c.id])
  );
  const collectionByName = new Map(
    (collections ?? []).map((c) => [c.name.toLowerCase(), c.id])
  );

  const validRows = rows.filter(
    (r): r is ParsedRowResult & { data: ExcelProductRow } => r.data !== null
  );

  for (const failed of rows.filter((r) => r.data === null)) {
    summary.failed.push({ row: failed.rowNumber, errors: failed.errors });
  }

  const seenSkus = new Set<string>();

  for (const { rowNumber, data } of validRows) {
    try {
      seenSkus.add(data.sku);

      const quantity = data.quantity_available;
      const productRecord = {
        sku: data.sku,
        name: data.product_name,
        slug: slugify(`${data.product_name}-${data.sku}`),
        description: data.description ?? null,
        material: data.material ?? null,
        size: data.size ?? null,
        color: data.color ?? null,
        weight: data.weight ?? null,
        gender: normalizeGender(data.gender),
        price: data.price,
        sale_price: data.sale_price ?? null,
        quantity_available: quantity,
        stock_status: normalizeStockStatus(data.stock_status, quantity),
        is_featured: data.featured_product ?? false,
        is_best_seller: data.best_seller ?? false,
        is_new_arrival: data.new_arrival ?? false,
        is_gothic: data.gothic_collection_flag ?? false,
        is_active: data.active_status ?? true,
        tags: splitList(data.product_tags),
        images: resolveImageUrls(data.product_images, supabaseUrl),
        source: "excel_import" as const,
      };

      const { data: existing } = await supabase
        .from("products")
        .select("id")
        .eq("sku", data.sku)
        .maybeSingle();

      let productId: string;

      if (existing) {
        const { error } = await supabase
          .from("products")
          .update(productRecord)
          .eq("id", existing.id);
        if (error) throw error;
        productId = existing.id;
        summary.updated += 1;
      } else {
        const { data: inserted, error } = await supabase
          .from("products")
          .insert(productRecord)
          .select("id")
          .single();
        if (error) throw error;
        productId = inserted.id;
        summary.created += 1;
      }

      // Sync category links
      const categoryNames = splitList(data.category).map((c) =>
        c.toLowerCase()
      );
      const categoryIds = categoryNames
        .map((name) => categoryByName.get(name))
        .filter((id): id is string => Boolean(id));

      await supabase.from("product_categories").delete().eq("product_id", productId);
      if (categoryIds.length > 0) {
        await supabase
          .from("product_categories")
          .insert(categoryIds.map((category_id) => ({ product_id: productId, category_id })));
      }

      // Sync collection links
      const collectionNames = splitList(data.collection).map((c) =>
        c.toLowerCase()
      );
      const collectionIds = collectionNames
        .map((name) => collectionByName.get(name))
        .filter((id): id is string => Boolean(id));

      await supabase.from("product_collections").delete().eq("product_id", productId);
      if (collectionIds.length > 0) {
        await supabase
          .from("product_collections")
          .insert(
            collectionIds.map((collection_id) => ({ product_id: productId, collection_id }))
          );
      }
    } catch (err) {
      summary.failed.push({
        row: rowNumber,
        errors: [err instanceof Error ? err.message : "Unknown error"],
      });
    }
  }

  // Archive products that came from a previous Excel import but are
  // missing from this one — only ever touches source='excel_import'
  // rows, so manually-added products are never silently archived.
  if (options.archiveMissing && seenSkus.size > 0) {
    const { data: archivable } = await supabase
      .from("products")
      .select("id, sku")
      .eq("source", "excel_import")
      .eq("is_active", true);

    const toArchive = (archivable ?? []).filter(
      (p) => p.sku && !seenSkus.has(p.sku)
    );

    if (toArchive.length > 0) {
      await supabase
        .from("products")
        .update({ is_active: false })
        .in("id", toArchive.map((p) => p.id));
      summary.archived = toArchive.length;
    }
  }

  await supabase.from("import_logs").insert({
    filename: options.filename,
    rows_created: summary.created,
    rows_updated: summary.updated,
    rows_archived: summary.archived,
    rows_failed: summary.failed.length,
    errors: summary.failed,
    imported_by: options.importedBy,
  });

  return summary;
}
