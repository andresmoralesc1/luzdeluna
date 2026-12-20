// Headless catalog loader for El Gato Colectivo.
// Fetches live products from https://gatocolectivo.com/api/public/catalog/<subdomain>
// with 60s ISR revalidation and graceful fallback to static BRAND_PRODUCTS.

export type LiveCatalogProduct = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  priceCOP: number;
  priceFormatted: string;
  stock: number;
  status: "ACTIVE" | "SOLD_OUT";
  inStock: boolean;
  category: string | null;
  imageUrl: string | null;
  photos: { url: string; alt: string; position: number }[];
  marketplaceUrl: string;
  whatsappUrl: string | null;
  updatedAt: string;
};

export type LiveCatalogResponse = {
  brand: {
    subdomain: string;
    nombre: string;
    bio: string | null;
    ciudad: string | null;
    avatarUrl: string | null;
    whatsappPhone: string | null;
    whatsappUrl: string | null;
    storefrontUrl: string;
    marketplaceUrl: string;
  };
  categories: string[];
  products: LiveCatalogProduct[];
  meta: { total: number; inStockCount: number; updatedAt: string };
};

const CATALOG_API_BASE =
  process.env.GATO_CATALOG_API_URL || "https://gatocolectivo.com/api/public/catalog";

function normKey(s: string | null | undefined): string {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export async function loadLiveCatalog<
  M extends {
    title?: string;
    description?: string;
    avatarUrl?: string | null;
    whatsappPhone?: string | null;
    ciudad?: string | null;
  },
  T extends {
    id: string;
    slug: string;
    title: string;
    description?: string | null;
    priceCents: number;
    category?: string | null;
    photos: { url: string; alt?: string | null }[];
  },
>(opts: {
  subdomain: string;
  fallbackMeta: M;
  fallbackProducts: T[];
  priceMultiplier: 1 | 100;
}): Promise<{ meta: M; products: T[] }> {
  const { subdomain, fallbackMeta, fallbackProducts, priceMultiplier } = opts;
  try {
    const res = await fetch(
      `${CATALOG_API_BASE}/${encodeURIComponent(subdomain)}`,
      {
        next: { revalidate: 60, tags: ["catalog"] },
        signal: AbortSignal.timeout(4500),
      },
    );
    if (!res.ok) {
      return { meta: fallbackMeta, products: fallbackProducts };
    }
    const data = (await res.json()) as LiveCatalogResponse;
    if (!data || !Array.isArray(data.products) || data.products.length === 0) {
      return { meta: fallbackMeta, products: fallbackProducts };
    }

    const templateDefaults = fallbackProducts[0];
    const products: T[] = data.products.map((live) => {
      const liveSlug = normKey(live.slug);
      const liveTitle = normKey(live.title);
      const matched =
        fallbackProducts.find((f) => normKey(f.slug) === liveSlug) ||
        fallbackProducts.find((f) => {
          const ft = normKey(f.title);
          return Boolean(ft && liveTitle && (ft === liveTitle || ft.includes(liveTitle) || liveTitle.includes(ft)));
        });

      const base = matched ?? templateDefaults ?? ({} as T);
      const photos =
        live.photos.length > 0
          ? live.photos.map((ph) => ({ url: ph.url, alt: ph.alt || live.title }))
          : matched?.photos ?? [];

      return {
        ...base,
        id: live.id,
        slug: live.slug,
        title: live.title,
        description: live.description ?? matched?.description ?? "",
        priceCents: Math.round(live.priceCOP * priceMultiplier),
        category: live.category ?? matched?.category ?? base.category ?? "Catálogo",
        photos,
      } as T;
    });

    const meta: M = {
      ...fallbackMeta,
      title: data.brand?.nombre || fallbackMeta.title,
      description: data.brand?.bio || fallbackMeta.description,
      avatarUrl: data.brand?.avatarUrl || fallbackMeta.avatarUrl,
      whatsappPhone: data.brand?.whatsappPhone || fallbackMeta.whatsappPhone,
      ciudad: data.brand?.ciudad || fallbackMeta.ciudad,
    };

    return { meta, products };
  } catch {
    return { meta: fallbackMeta, products: fallbackProducts };
  }
}
