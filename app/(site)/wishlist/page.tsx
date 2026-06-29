"use client";

import { useEffect, useState } from "react";
import { useWishlist } from "@/lib/hooks/useWishlist";
import { createClient } from "@/lib/supabase/client";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (ids.length === 0) {
      setProducts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    supabase
      .from("products")
      .select("*")
      .in("id", ids)
      .eq("is_active", true)
      .then(({ data }) => {
        setProducts((data as Product[]) ?? []);
        setIsLoading(false);
      });
  }, [ids]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <h1 className="font-display text-3xl text-ink">Your Wishlist</h1>

      {!isLoading && products.length === 0 && (
        <div className="mt-16 flex flex-col items-center text-center">
          <Heart className="h-10 w-10 text-line" />
          <p className="mt-4 text-ink-muted">
            Nothing saved yet. Tap the heart on any piece to keep it here.
          </p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
