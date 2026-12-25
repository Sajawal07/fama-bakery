import { business, type Product } from "@/config/bakery.config";
import { formatPrice } from "./format";

export interface OrderLine {
  product: Product;
  quantity: number;
}

export interface OrderDetails {
  name?: string;
  when?: string;
  note?: string;
}

const link = (message: string) => `https://wa.me/${business.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

const GREETING = `Assalam-o-Alaikum ${business.name}!`;

export const orderTotal = (lines: OrderLine[]) => lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);

const describe = ({ product, quantity }: OrderLine) =>
  `• ${quantity} x ${product.name} (${product.unit}): ${formatPrice(product.price * quantity)}`;

/** Message for a full order. Every line carries the product name and price from the config file. */
export function orderMessage(lines: OrderLine[], details: OrderDetails = {}): string {
  const extra = [
    details.name?.trim() && `Name: ${details.name.trim()}`,
    details.when?.trim() && `Needed: ${details.when.trim()}`,
    details.note?.trim() && `Note: ${details.note.trim()}`,
  ].filter(Boolean);

  return [
    GREETING,
    "I’d like to order:",
    "",
    ...lines.map(describe),
    "",
    `Total: ${formatPrice(orderTotal(lines))}`,
    ...(extra.length ? ["", ...extra] : []),
    "",
    "Please confirm when it can be ready.",
  ].join("\n");
}

export const orderLink = (lines: OrderLine[], details?: OrderDetails) => link(orderMessage(lines, details));

export const productLink = (product: Product, quantity = 1) => orderLink([{ product, quantity }]);

export const generalEnquiry = () => link(`${GREETING}\nI’d like to place an order. What’s fresh this week?`);
