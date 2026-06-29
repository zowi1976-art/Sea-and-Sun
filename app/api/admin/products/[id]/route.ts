import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaff, UnauthorizedError } from "@/lib/supabase/requireStaff";
import { createAdminClient } from "@/lib/supabase/admin";

const productSchema = z.object({
  sku: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  material: z.string().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  gender: z.enum(["women", "men", "unisex"]),
  price: z.number().min(0),
  sale_price: z.number().nullable().optional(),
  quantity_available: z.number().int().min(0),
  is_featured: z.boolean(),
  is_best_seller: z.boolean(),
  is_new_arrival: z.boolean(),
  is_gothic: z.boolean(),
  is_active: z.boolean(),
  category_ids: z.array(z.string()),
  collection_ids: z.array(z.string()),
  images: z.array(z.string()),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireStaff();
    const body = productSchema.parse(await request.json());
    const supabase = createAdminClient();

    const { error } = await supabase
      .from("products")
      .update({
        sku: body.sku || null,
        name: body.name,
        description: body.description || null,
        material: body.material || null,
        size: body.size || null,
        color: body.color || null,
        gender: body.gender,
        price: body.price,
        sale_price: body.sale_price ?? null,
        quantity_available: body.quantity_available,
        is_featured: body.is_featured,
        is_best_seller: body.is_best_seller,
        is_new_arrival: body.is_new_arrival,
        is_gothic: body.is_gothic,
        is_active: body.is_active,
        images: body.images,
      })
      .eq("id", params.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await supabase.from("product_categories").delete().eq("product_id", params.id);
    if (body.category_ids.length > 0) {
      await supabase.from("product_categories").insert(
        body.category_ids.map((category_id) => ({
          product_id: params.id,
          category_id,
        }))
      );
    }

    await supabase.from("product_collections").delete().eq("product_id", params.id);
    if (body.collection_ids.length > 0) {
      await supabase.from("product_collections").insert(
        body.collection_ids.map((collection_id) => ({
          product_id: params.id,
          collection_id,
        }))
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireStaff();
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("products")
      .update({ is_active: false })
      .eq("id", params.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    console.error(err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
