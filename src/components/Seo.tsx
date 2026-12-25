import { useEffect } from "react";
import { business, products } from "@/config/bakery.config";

/**
 * Structured data for search engines, built from the config file so prices in
 * Google always match prices on the page. The static tags are in index.html.
 */
export function Seo() {
  useEffect(() => {
    const prices = products.map((p) => p.price);
    const data = {
      "@context": "https://schema.org",
      "@type": "Bakery",
      name: business.name,
      description: "Home bakery in Pakistan baking brownies, cookies, cupcakes, chicken patties, chicken bread, mini pizza, tea cake and donuts to order.",
      telephone: `+${business.whatsappNumber}`,
      priceRange: `Rs ${Math.min(...prices)} to Rs ${Math.max(...prices)}`,
      currenciesAccepted: business.currency,
      address: { "@type": "PostalAddress", addressCountry: "PK" },
      sameAs: Object.values(business.social).filter(Boolean),
      ...(business.siteUrl ? { url: business.siteUrl, image: `${business.siteUrl}/og-image.jpg` } : {}),
      hasMenu: {
        "@type": "Menu",
        hasMenuItem: products.map((p) => ({
          "@type": "MenuItem",
          name: p.name,
          description: p.description,
          offers: { "@type": "Offer", price: p.price, priceCurrency: business.currency },
        })),
      },
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(data);
    document.head.append(script);

    let canonical: HTMLLinkElement | null = null;
    if (business.siteUrl) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = business.siteUrl;
      document.head.append(canonical);
    }
    return () => {
      script.remove();
      canonical?.remove();
    };
  }, []);

  return null;
}
