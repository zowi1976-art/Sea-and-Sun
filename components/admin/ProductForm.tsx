"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUploader } from "./ImageUploader";
import type { Category, Collection, Product } from "@/types";

interface Props {
  product?: Product;
  categories: Category[];
  collections: Collection[];
}

export function ProductForm({ product, categories, collections }: Props) {
  const router = useRouter();
  const isEditing = Boolean(product);

  const [form, setForm] = useState({
    sku: product?.sku ?? "",
    name: product?.name ?? "",
    description: product?.description ?? "",
    material: product?.material ?? "",
    size: product?.size ?? "",
    color: product?.color ?? "",
    gender: product?.gender ?? "unisex",
    price: product?.price ?? 0,
    sale_price: product?.sale_price ?? "",
    quantity_available: product?.quantity_available ?? 0,
    is_featured: product?.is_featured ?? false,
    is_best_seller: product?.is_best_seller ?? false,
    is_new_arrival: product?.is_new_arrival ?? false,
    is_gothic: product?.is_gothic ?? false,
    is_active: product?.is_active ?? true,
    category_ids: product?.categories?.map((c) => c.id) ?? [],
    collection_ids: product?.collections?.map((c) => c.id) ?? [],
    images: product?.images ?? [],
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleArrayValue(key: "category_ids" | "collection_ids", id: string) {
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(id)
        ? f[key].filter((v) => v !== id)
        : [...f[key], id],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    const payload = {
      ...form,
      sale_price: form.sale_price === "" ? null : Number(form.sale_price),
      price: Number(form.price),
      quantity_available: Number(form.quantity_available),
    };

    try {
      const res = await fetch(
        isEditing
          ? `/api/admin/products/${product!.id}`
          : "/api/admin/products",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Failed to save product");
      }

      router.push("/admin/dashboard/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Product Name">
          <input
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="SKU">
          <input
            value={form.sku}
            onChange={(e) => update("sku", e.target.value)}
            className="input"
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          className="input"
        />
      </Field>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Price (USD)">
          <input
            type="number"
            step="0.01"
            required
            value={form.price}
            onChange={(e) => update("price", Number(e.target.value) as any)}
            className="input"
          />
        </Field>
        <Field label="Sale Price (optional)">
          <input
            type="number"
            step="0.01"
            value={form.sale_price}
            onChange={(e) => update("sale_price", e.target.value as any)}
            className="input"
          />
        </Field>
        <Field label="Quantity Available">
          <input
            type="number"
            required
            value={form.quantity_available}
            onChange={(e) =>
              update("quantity_available", Number(e.target.value) as any)
            }
            className="input"
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Material">
          <input
            value={form.material}
            onChange={(e) => update("material", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Size">
          <input
            value={form.size}
            onChange={(e) => update("size", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Color">
          <input
            value={form.color}
            onChange={(e) => update("color", e.target.value)}
            className="input"
          />
        </Field>
      </div>

      <Field label="Gender">
        <select
          value={form.gender}
          onChange={(e) => update("gender", e.target.value as any)}
          className="input"
        >
          <option value="unisex">Unisex</option>
          <option value="women">Women</option>
          <option value="men">Men</option>
        </select>
      </Field>

      <Field label="Categories">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => toggleArrayValue("category_ids", cat.id)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                form.category_ids.includes(cat.id)
                  ? "border-ink bg-ink text-surface"
                  : "border-line text-ink-muted"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Collections">
        <div className="flex flex-wrap gap-2">
          {collections.map((col) => (
            <button
              type="button"
              key={col.id}
              onClick={() => toggleArrayValue("collection_ids", col.id)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                form.collection_ids.includes(col.id)
                  ? "border-ink bg-ink text-surface"
                  : "border-line text-ink-muted"
              }`}
            >
              {col.name}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Images">
        <ImageUploader
          images={form.images}
          onChange={(images) => update("images", images)}
        />
      </Field>

      <div className="flex flex-wrap gap-5">
        <Checkbox
          label="Featured"
          checked={form.is_featured}
          onChange={(v) => update("is_featured", v)}
        />
        <Checkbox
          label="Best Seller"
          checked={form.is_best_seller}
          onChange={(v) => update("is_best_seller", v)}
        />
        <Checkbox
          label="New Arrival"
          checked={form.is_new_arrival}
          onChange={(v) => update("is_new_arrival", v)}
        />
        <Checkbox
          label="Black Pearl (Gothic)"
          checked={form.is_gothic}
          onChange={(v) => update("is_gothic", v)}
        />
        <Checkbox
          label="Active"
          checked={form.is_active}
          onChange={(v) => update("is_active", v)}
        />
      </div>

      {error && <p className="text-sm text-accent">{error}</p>}

      <button
        type="submit"
        disabled={isSaving}
        className="rounded-full bg-ink px-7 py-3 font-display text-sm uppercase tracking-widest text-surface disabled:opacity-60"
      >
        {isSaving ? "Saving…" : isEditing ? "Save Changes" : "Create Product"}
      </button>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 1px solid rgb(var(--c-line));
          background: rgb(var(--c-surface));
          color: rgb(var(--c-ink));
          border-radius: 0.5rem;
          padding: 0.65rem 0.9rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: rgb(var(--c-gold));
        }
      `}</style>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-wide text-ink-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-gold"
      />
      {label}
    </label>
  );
}
