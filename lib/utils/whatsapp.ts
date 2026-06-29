const STORE_WHATSAPP_NUMBER = "525520895575"; // +52 55 2089 5575, digits only

export interface WhatsAppProductInfo {
  name: string;
  price: number;
  salePrice?: number | null;
  slug: string;
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Builds a wa.me deep link pre-filled with product name, price, and a
 * link back to the product page, per the spec's required message format.
 */
export function buildWhatsAppOrderLink(
  product: WhatsAppProductInfo,
  siteUrl: string
): string {
  const effectivePrice = product.salePrice ?? product.price;
  const productLink = `${siteUrl}/product/${product.slug}`;

  const message = [
    "Hello! I would like to purchase:",
    product.name,
    formatPrice(effectivePrice),
    productLink,
  ].join("\n");

  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message
  )}`;
}
