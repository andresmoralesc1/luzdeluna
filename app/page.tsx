import { LuzDeLunaBespokeHome } from "@/components/brand-home";
import { BRAND_META, BRAND_PRODUCTS } from "@/lib/brand-data";
import { loadLiveCatalog } from "@/lib/gato-catalog";

export const revalidate = 60;

export default async function HomePage() {
  const { meta, products } = await loadLiveCatalog({
    subdomain: "luzdeluna",
    fallbackMeta: BRAND_META,
    fallbackProducts: BRAND_PRODUCTS,
    priceMultiplier: 1,
  });
  return <LuzDeLunaBespokeHome meta={meta} products={products} />;
}
