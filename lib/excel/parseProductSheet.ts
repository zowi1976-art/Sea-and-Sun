import ExcelJS from "exceljs";
import { z } from "zod";
import type { ExcelProductRow } from "@/types";

/**
 * Header matching is intentionally forgiving: the spec lists fields like
 * "Product Name" / "Stock Status" / "Gothic Collection Flag" — a real
 * store owner will not type those exactly the same way twice. We
 * normalize to snake_case and match against known aliases per field,
 * so "Qty Available", "Quantity", and "Quantity Available" all resolve
 * to the same target.
 */
const HEADER_ALIASES: Record<keyof ExcelProductRow, string[]> = {
  sku: ["sku", "product sku", "code"],
  product_name: ["product name", "name", "title"],
  description: ["description", "desc"],
  category: ["category", "categories"],
  collection: ["collection", "collections"],
  gender: ["gender"],
  price: ["price", "regular price"],
  sale_price: ["sale price", "discount price", "sale"],
  quantity_available: [
    "quantity available",
    "quantity",
    "qty",
    "qty available",
    "stock quantity",
  ],
  stock_status: ["stock status", "status"],
  material: ["material", "materials"],
  size: ["size"],
  color: ["color", "colour"],
  weight: ["weight"],
  product_tags: ["product tags", "tags"],
  product_images: [
    "product images",
    "images",
    "image",
    "image url",
    "image urls",
    "image filenames",
  ],
  featured_product: ["featured product", "featured"],
  best_seller: ["best seller", "bestseller"],
  new_arrival: ["new arrival", "new"],
  gothic_collection_flag: [
    "gothic collection flag",
    "gothic",
    "black pearl",
    "gothic flag",
  ],
  active_status: ["active / inactive status", "active status", "active"],
};

function normalizeHeader(raw: string): string {
  return raw.trim().toLowerCase().replace(/[_\s]+/g, " ");
}

function buildHeaderMap(headerRow: string[]): Map<number, keyof ExcelProductRow> {
  const map = new Map<number, keyof ExcelProductRow>();

  headerRow.forEach((rawHeader, colIndex) => {
    if (!rawHeader) return;
    const normalized = normalizeHeader(rawHeader);

    for (const [field, aliases] of Object.entries(HEADER_ALIASES) as [
      keyof ExcelProductRow,
      string[]
    ][]) {
      if (aliases.includes(normalized)) {
        map.set(colIndex, field);
        break;
      }
    }
  });

  return map;
}

function parseBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    return ["yes", "true", "1", "y", "active"].includes(v);
  }
  return false;
}

function cellToString(cell: ExcelJS.CellValue): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell === "object" && "text" in cell) return String(cell.text);
  if (typeof cell === "object" && "result" in cell)
    return String((cell as { result: unknown }).result ?? "");
  return String(cell);
}

function cellToNumber(cell: ExcelJS.CellValue): number | undefined {
  const str = cellToString(cell).replace(/[^0-9.-]/g, "");
  if (str === "") return undefined;
  const n = Number(str);
  return Number.isFinite(n) ? n : undefined;
}

export interface ParsedRowResult {
  rowNumber: number;
  data: ExcelProductRow | null;
  errors: string[];
}

const rowSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  product_name: z.string().min(1, "Product Name is required"),
  price: z.number().min(0, "Price must be 0 or greater"),
  quantity_available: z.number().int().min(0, "Quantity must be 0 or greater"),
});

/**
 * Parses an uploaded .xlsx buffer into validated product rows.
 * Returns both successfully parsed rows and per-row error messages so
 * the admin UI can show exactly which rows need fixing — without
 * blocking the rows that did parse correctly.
 */
export async function parseProductSheet(
  buffer: ArrayBuffer | Buffer
): Promise<ParsedRowResult[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as ArrayBuffer);

  const sheet = workbook.worksheets[0];
  if (!sheet) {
    throw new Error("The uploaded file has no worksheets.");
  }

  const headerRow = sheet.getRow(1).values as ExcelJS.CellValue[];
  const headerStrings = headerRow.map((c) => cellToString(c));
  const headerMap = buildHeaderMap(headerStrings);

  if (
    ![...headerMap.values()].includes("sku") ||
    ![...headerMap.values()].includes("product_name")
  ) {
    throw new Error(
      'Could not find required columns "SKU" and "Product Name" in the first row of the sheet. Please check the column headers match the template.'
    );
  }

  const results: ParsedRowResult[] = [];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // header row

    const raw: Partial<Record<keyof ExcelProductRow, unknown>> = {};

    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const field = headerMap.get(colNumber);
      if (!field) return;

      switch (field) {
        case "price":
        case "sale_price":
        case "quantity_available":
        case "weight":
          raw[field] = cellToNumber(cell.value);
          break;
        case "featured_product":
        case "best_seller":
        case "new_arrival":
        case "gothic_collection_flag":
        case "active_status":
          raw[field] = parseBoolean(cell.value);
          break;
        default:
          raw[field] = cellToString(cell.value).trim();
      }
    });

    // Skip fully blank rows silently (common at the end of a sheet)
    const isBlank = Object.values(raw).every(
      (v) => v === undefined || v === "" || v === null
    );
    if (isBlank) return;

    const candidate = {
      sku: (raw.sku as string) ?? "",
      product_name: (raw.product_name as string) ?? "",
      description: raw.description as string | undefined,
      category: raw.category as string | undefined,
      collection: raw.collection as string | undefined,
      gender: raw.gender as string | undefined,
      price: (raw.price as number) ?? NaN,
      sale_price: raw.sale_price as number | undefined,
      quantity_available: (raw.quantity_available as number) ?? NaN,
      stock_status: raw.stock_status as string | undefined,
      material: raw.material as string | undefined,
      size: raw.size as string | undefined,
      color: raw.color as string | undefined,
      weight: raw.weight as number | undefined,
      product_tags: raw.product_tags as string | undefined,
      product_images: raw.product_images as string | undefined,
      featured_product: raw.featured_product as boolean | undefined,
      best_seller: raw.best_seller as boolean | undefined,
      new_arrival: raw.new_arrival as boolean | undefined,
      gothic_collection_flag: raw.gothic_collection_flag as
        | boolean
        | undefined,
      active_status: raw.active_status as boolean | undefined,
    };

    const parsed = rowSchema.safeParse(candidate);

    if (!parsed.success) {
      results.push({
        rowNumber,
        data: null,
        errors: parsed.error.issues.map(
          (i) => `${i.path.join(".")}: ${i.message}`
        ),
      });
      return;
    }

    results.push({
      rowNumber,
      data: candidate as ExcelProductRow,
      errors: [],
    });
  });

  return results;
}
