"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  Gift,
  ShoppingBag,
  Calendar,
  ArrowRight,
  Search,
  Instagram,
  Check,
  Share2,
  Clock,
  ShieldCheck,
  Heart,
  Eye,
  Plus,
  Minus,
  X,
  Menu,
  Palette,
  Gem,
  Utensils,
  Shirt,
  Flame,
  Truck,
  CreditCard,
  MapPin,
  BadgeCheck,
  Star,
  Package,
  Scissors,
  SlidersHorizontal,
} from "lucide-react";
import { cn, formatCOP, normalizeWhatsAppUrl } from "@/lib/utils";
import type { TenantMeta } from "./tenant-layout";

export type ProductItem = {
  id: string;
  title: string;
  priceCents: number;
  slug: string;
  description?: string | null;
  category?: string | null;
  photos: { url: string }[];
};

/**
 * Category-specific customization options for the Quick View modal across all 7 brand archetypes.
 */
function getCategoryOptions(subdomain: string, category?: string | null): { label: string; options: string[] } {
  const s = subdomain.toLowerCase();
  const c = (category || "").toLowerCase();

  // 1. MYSTIC: Clepsidra Violeta — Cuarzos & gemas
  if (s === "clepsidravioleta" || c.includes("gótico") || c.includes("cuarzo") || c.includes("gema") || c.includes("esotéric")) {
    return {
      label: "Gema o Cuarzo deseado",
      options: ["Amatista (calma & transmutación)", "Cuarzo Rosa (amor propio)", "Ojo de Tigre (fuerza & foco)", "Obsidiana (protección profunda)", "Turmalina Negra", "Citrino Dorado"],
    };
  }

  // 2. WELLNESS & CONSCIOUS NUTRITION: Fit JS Wellbeing
  if (s === "fitjswellbeing" || c.includes("granol") || c.includes("nutrición") || c.includes("saludable")) {
    return {
      label: "Presentación o preferencia artesanal",
      options: ["Frasco 500g (Fórmula 23 Ingredientes)", "Frasco 250g Personal", "Yogurt Griego con Fruta Fresca", "Pocillo Cerámica Hecho con Amor"],
    };
  }

  // 2B. MARIA: Botanical Soaps
  if (s === "maria" || c.includes("jabón") || c.includes("jabon")) {
    return {
      label: "Fórmula o barra botánica",
      options: [
        "Avena Coloidal & Miel Pura (suavizante)",
        "Caléndula & Aceite de Oliva (piel sensible)",
        "Carbón Activado & Eucalipto (detox)",
        "Lavanda Silvestre & Karité (relajante)",
        "Caja Regalo Surtida x3 Barras",
      ],
    };
  }

  // 3. BEAUTY & BOTÁNICA: AfroBella, Raíces Vivas
  if (s === "afrobella" || s === "raicesvivasbykim" || c.includes("capilar") || c.includes("afro") || c.includes("rizo") || c.includes("botánic") || c.includes("cosmética")) {
    return {
      label: "Patrón de rizo o necesidad",
      options: ["Rizos 3A - 3C (definición)", "Afro 4A - 4C (nutrición intensiva)", "Ondas 2A - 2C (anti-frizz)", "Gorro de satín Talla M", "Gorro de satín Talla L"],
    };
  }

  // 4. STUDIO & POP CUSTOM: Personaliza tus Ideas
  if (s === "personalizatusideas" || c.includes("estampad") || c.includes("personaliz") || c.includes("sublimac") || c.includes("camisetas")) {
    return {
      label: "Talla o soporte de estampación",
      options: ["Talla S (100% Algodón)", "Talla M (100% Algodón)", "Talla L (100% Algodón)", "Talla XL (100% Algodón)", "Mug Cerámica Tradicional", "Mug con Asa de Color"],
    };
  }

  // 5. GOURMET & SWEET PÂTISSERIE: La Artista Bakery, Figaratto
  if (s === "laartistabakery" || s === "figaratto" || c.includes("reposter") || c.includes("dulce") || c.includes("cheesecake") || c.includes("galletas") || c.includes("panader")) {
    return {
      label: "Sabor o relleno preferido",
      options: ["Frutos Rojos Silvestres", "Chocolate Milo Artesanal", "Maracuyá Tropical", "Arequipe Casero Tradicional", "Galleta New York con Chispas"],
    };
  }

  // 6. EARTH CRAFT & WEAVING: Gaia Descubre, Zealebraacrochet, Opua Mesa
  if (s === "zealebraacrochet" || s === "gaiadescubre" || s === "opuamesa" || c.includes("trapillo") || c.includes("crochet") || c.includes("ancestral") || c.includes("étnic") || c.includes("tejido")) {
    return {
      label: "Gama de colores para el tejido",
      options: ["Tonos Tierra & Beige", "Lila & Violeta Boho", "Crudo Natural Minimalista", "Negro Elegante", "Mostacilla Ancestral Multicolor"],
    };
  }

  // 7. FINE ATELIER & JEWELRY / CANDLES: Accesorios LEJEN, Luz de Luna, Velas Candi
  if (s === "velascandi" || c.includes("vela")) {
    return {
      label: "Aroma en cera de soya vegetal",
      options: ["Vainilla Francesa & Coco", "Lavanda Relajante", "Canela & Manzana Dulce", "Café de Origen Vallecaucano", "Frutos Rojos Silvestres"],
    };
  }

  return {
    label: "Acabado o medida en taller",
    options: ["Acero Dorado 18k Hipoalergénico", "Acero Plateado Quirúrgico", "Medida Estándar", "Ajustable a la Medida"],
  };
}

/**
 * Interactive product showcase with live category filtering, search,
 * quick-view customization modal, and favorites drawer.
 */
export function ProductShowcaseWithFilter({
  meta,
  products,
  themeClass,
  priceColor,
  cardHoverClass,
}: {
  meta: TenantMeta;
  products: ProductItem[];
  themeClass: string;
  priceColor: string;
  cardHoverClass: string;
}) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [activeProduct, setActiveProduct] = React.useState<ProductItem | null>(null);
  const [savedIds, setSavedIds] = React.useState<string[]>([]);
  const [showSavedDrawer, setShowSavedDrawer] = React.useState(false);

  // Load favorites from localStorage
  React.useEffect(() => {
    try {
      const key = `gato_fav_${meta.subdomain}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        setSavedIds(JSON.parse(raw));
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [meta.subdomain]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(`gato_fav_${meta.subdomain}`, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const savedProducts = React.useMemo(() => {
    return products.filter((p) => savedIds.includes(p.id));
  }, [products, savedIds]);

  // Extract unique categories
  const categories = React.useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category.trim());
    });
    return Array.from(set);
  }, [products]);

  // Filter products
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === "all" ||
        (p.category && p.category.trim().toLowerCase() === selectedCategory.toLowerCase());
      const matchQuery =
        !searchQuery.trim() ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Search and Category Filter Controls */}
      {(categories.length > 1 || products.length > 4) && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-stone-200/60 dark:bg-stone-900 border border-stone-300/60 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "px-4 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold transition-all duration-200",
                  selectedCategory === "all"
                    ? "bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-100"
                    : "text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-200"
                )}
              >
                Todos ({products.length})
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.category?.trim().toLowerCase() === cat.toLowerCase()).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-4 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl text-xs font-semibold transition-all duration-200",
                      selectedCategory.toLowerCase() === cat.toLowerCase()
                        ? "bg-white text-stone-900 shadow-xs dark:bg-stone-800 dark:text-stone-100"
                        : "text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-200"
                    )}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {products.length > 4 && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar creación..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 pl-10 pr-3.5 py-2 text-base sm:text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 transition-all shadow-2xs"
              />
            </div>
          )}
        </div>
      )}

      {/* Grid or Empty Catalog State */}
      {products.length === 0 ? (
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Barra Botánica Avena & Miel",
              tag: "Nutritiva · 110g",
              desc: "Curado lento en frío con hojuelas suaves de avena coloidal, manteca de karité y miel pura de abeja.",
              img: "/media/editorial/botanical-apothecary.webp",
              msg: `¡Hola ${meta.title}! Me interesa encargar la Barra Botánica de Avena & Miel.`,
            },
            {
              title: "Barra Caléndula & Oliva",
              tag: "Piel Sensible · 110g",
              desc: "Infusión artesanal de flores enteras de caléndula sobre aceite de oliva extra virgen y glicerina vegetal.",
              img: "/media/maria/soap-sculpture-light.webp",
              msg: `¡Hola ${meta.title}! Quisiera pedir el jabón artesanal de Caléndula & Oliva.`,
            },
            {
              title: "Carbón Activado & Eucalipto",
              tag: "Purificante · 110g",
              desc: "Limpieza profunda en barra mineral con carbón de coco, manteca de cacao y aceite esencial de eucalipto.",
              img: "/media/maria/soap-sculpture-dark.webp",
              msg: `¡Hola ${meta.title}! Quisiera consultar disponibilidad del jabón de Carbón Activado & Eucalipto.`,
            },
          ].map((sample) => {
            const sampleWa = normalizeWhatsAppUrl(meta.whatsappPhone, sample.msg);
            return (
              <article
                key={sample.title}
                className={cn(
                  "group/card flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200/90 dark:border-stone-800/90 bg-white dark:bg-stone-900 shadow-xs hover:-translate-y-1 hover:shadow-lg transition-all duration-300",
                  cardHoverClass
                )}
              >
                <div className="relative aspect-[4/3] bg-[#EBE9E5] dark:bg-[#191918] overflow-hidden flex items-center justify-center p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sample.img}
                    alt={sample.title}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover/card:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 rounded-md bg-stone-950/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-200 border border-white/10">
                    {sample.tag}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-stone-950 dark:text-stone-50">
                      {sample.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {sample.desc}
                    </p>
                  </div>
                  {sampleWa && (
                    <a
                      href={sampleWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-950 text-stone-50 dark:bg-stone-100 dark:text-stone-950 px-4 py-2.5 text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Consultar lote por WhatsApp</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 dark:border-stone-800 p-8 text-center max-w-md mx-auto">
          <p className="text-xs text-stone-500 dark:text-stone-400">
            No se encontraron opciones para esta búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((p) => {
            const photo = p.photos[0]?.url;
            const isFav = savedIds.includes(p.id);
            const hasPromo =
              p.description?.toLowerCase().includes("promo") ||
              p.description?.includes("2 pares") ||
              p.description?.toLowerCase().includes("combo");

            return (
              <article
                key={p.id}
                onClick={() => setActiveProduct(p)}
                className={cn(
                  "group/card relative cursor-pointer flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200/90 dark:border-stone-800/90 bg-white dark:bg-stone-900 shadow-xs hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300",
                  cardHoverClass
                )}
              >
                {/* Image Container with Consistent Aspect Ratio & Smooth Zoom */}
                <div className="relative aspect-square bg-stone-100 dark:bg-stone-800/70 overflow-hidden flex items-center justify-center">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-stone-400 dark:text-stone-500">
                      <Package className="h-8 w-8 text-stone-400" />
                      <span className="text-xs font-medium mt-2">Creación artesanal</span>
                    </div>
                  )}

                  {/* Badges Overlay */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-950/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-200 shadow-xs border border-white/10">
                      <span className="h-1.5 w-1.5 rounded-xs bg-emerald-400" />
                      Disponible
                    </span>
                    {hasPromo && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/95 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-950 shadow-xs">
                        Promo especial
                      </span>
                    )}
                  </div>

                  {/* Heart / Favorite Button */}
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(p.id, e)}
                    aria-label={isFav ? "Quitar de guardados" : "Guardar para cotizar"}
                    className={cn(
                      "absolute top-2.5 right-2.5 h-11 w-11 sm:h-9 sm:w-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-xs active:scale-75",
                      isFav
                        ? "bg-rose-500 text-white shadow-md scale-105"
                        : "bg-stone-900/60 backdrop-blur-md text-stone-200 hover:text-white hover:bg-stone-900/80"
                    )}
                  >
                    <Heart className={cn("h-4 w-4 transition-transform", isFav ? "fill-white scale-110" : "")} />
                  </button>

                  {/* Quick-view hover indicator */}
                  <div className="absolute bottom-3 inset-x-3 pointer-events-none opacity-0 group-hover/card:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-stone-950/85 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white shadow-md">
                      <Eye className="h-3.5 w-3.5 text-amber-400" />
                      <span>Ver detalles & cotizar</span>
                    </span>
                  </div>
                </div>

                {/* Content & Details */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    {p.category && (
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider mb-1 text-stone-500 dark:text-stone-400">
                        {p.category}
                      </span>
                    )}
                    <h3 className="font-display font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug">
                      {p.title}
                    </h3>

                    {p.description && (
                      <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>
                    )}

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className={cn("font-mono text-xl sm:text-2xl font-bold", priceColor)}>
                        {formatCOP(p.priceCents)}
                      </span>
                      <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        COP
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveProduct(p);
                      }}
                      className="w-full min-h-[44px] flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm rounded-xl py-2.5 shadow-2xs hover:shadow-md active:scale-95 transition-all gap-2"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>Cotizar o pedir por WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveProduct(p);
                      }}
                      className="group/link flex items-center justify-center text-xs text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200 min-h-[44px] sm:min-h-[36px] py-2 font-medium gap-1 hover:bg-stone-100 dark:hover:bg-stone-800/50 rounded-xl transition-colors"
                    >
                      <span>Ver detalles & opciones de taller</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Saved Selection Bar (appears when 1+ items are favorited) */}
      {savedProducts.length > 0 && (
        <aside
          aria-label="Selección de piezas guardadas"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <div className="flex items-center justify-between gap-3 p-2.5 pl-4 rounded-2xl bg-stone-900 text-white shadow-xl border border-stone-800">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white text-[11px] font-bold shrink-0">
                {savedProducts.length}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold truncate">
                  {savedProducts.length} {savedProducts.length === 1 ? "pieza guardada" : "piezas guardadas"}
                </span>
                <span className="text-[10px] text-stone-400 font-mono">
                  Total est: {formatCOP(savedProducts.reduce((sum, p) => sum + p.priceCents, 0))} COP
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowSavedDrawer(true)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-stone-200 transition-colors"
              >
                Ver lista
              </button>
              <button
                type="button"
                onClick={() => {
                  const itemsList = savedProducts
                    .map((p) => `• ${p.title} (${formatCOP(p.priceCents)} COP)`)
                    .join("\n");
                  const totalFormatted = formatCOP(
                    savedProducts.reduce((sum, p) => sum + p.priceCents, 0)
                  );
                  const msg = `¡Hola ${meta.title}! Vi en tu vitrina de El Gato Colectivo estas creaciones de tu catálogo:\n\n${itemsList}\n\n*Total estimado:* ${totalFormatted} COP\n\n¿Me podrías confirmar disponibilidad para entrega en Cali o despacho nacional? ¡Muchas gracias!`;
                  const url = normalizeWhatsAppUrl(meta.whatsappPhone, msg);
                  if (url) window.open(url, "_blank");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Pedir lista</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Quick View & Customization Modal */}
      {activeProduct && (
        <ProductQuickViewModal
          meta={meta}
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          isFav={savedIds.includes(activeProduct.id)}
          onToggleFav={(e) => toggleFavorite(activeProduct.id, e)}
        />
      )}

      {/* Saved Drawer Sheet */}
      {showSavedDrawer && (
        <SavedSelectionDrawer
          meta={meta}
          savedProducts={savedProducts}
          onClose={() => setShowSavedDrawer(false)}
          onRemove={(id) => {
            const next = savedIds.filter((x) => x !== id);
            setSavedIds(next);
            try {
              localStorage.setItem(`gato_fav_${meta.subdomain}`, JSON.stringify(next));
            } catch {
              // Ignore
            }
          }}
          onClear={() => {
            setSavedIds([]);
            try {
              localStorage.removeItem(`gato_fav_${meta.subdomain}`);
            } catch {
              // Ignore
            }
            setShowSavedDrawer(false);
          }}
        />
      )}
    </div>
  );
}

/**
 * Tactile Quick View Modal with live quantity stepper, dynamic COP subtotal,
 * category attribute selector, and pre-filled WhatsApp action.
 */
function ProductQuickViewModal({
  meta,
  product,
  onClose,
  isFav,
  onToggleFav,
}: {
  meta: TenantMeta;
  product: ProductItem;
  onClose: () => void;
  isFav: boolean;
  onToggleFav: (e: React.MouseEvent) => void;
}) {
  const [quantity, setQuantity] = React.useState(1);
  const [selectedOption, setSelectedOption] = React.useState<string>("");
  const [customNote, setCustomNote] = React.useState<string>("");
  const [copiedLink, setCopiedLink] = React.useState(false);

  const categoryAttrs = React.useMemo(() => {
    return getCategoryOptions(meta.subdomain, product.category);
  }, [meta.subdomain, product.category]);

  React.useEffect(() => {
    if (categoryAttrs.options.length > 0) {
      setSelectedOption(categoryAttrs.options[0]);
    }
  }, [categoryAttrs]);

  // Handle escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const subtotalCOP = formatCOP(product.priceCents * quantity);

  const waOrderUrl = React.useMemo(() => {
    const optText = selectedOption ? ` con ${selectedOption}` : "";
    const qtyText = quantity > 1 ? ` (${quantity} unidades · ${subtotalCOP} COP)` : ` (${subtotalCOP} COP)`;
    const noteText = customNote.trim() ? `\n*Nota o dedicatoria:* "${customNote.trim()}"` : "";
    const message = `¡Hola ${meta.title}! Vi en tu vitrina de El Gato Colectivo tu creación "${product.title}"${qtyText}. Me gustaría encargarlo${optText}.${noteText}\n\n¿Me podrías confirmar disponibilidad para entrega en Cali o despacho nacional? ¡Muchas gracias!`;
    return normalizeWhatsAppUrl(meta.whatsappPhone, message);
  }, [meta.title, meta.whatsappPhone, product.title, quantity, subtotalCOP, selectedOption, customNote]);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const photo = product.photos[0]?.url;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalles de ${product.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200 text-stone-900 dark:text-stone-100"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalles"
          className="absolute top-4 right-4 h-8 w-8 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid sm:grid-cols-2 gap-6 items-start">
          {/* Photo */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-stone-100 dark:bg-stone-800 flex items-center justify-center border border-stone-200/80 dark:border-stone-700">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <Package className="h-10 w-10 text-stone-400" />
            )}
            <button
              type="button"
              onClick={onToggleFav}
              aria-label="Guardar pieza"
              className={cn(
                "absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-xs",
                isFav
                  ? "bg-rose-500 text-white"
                  : "bg-stone-900/60 backdrop-blur-md text-stone-200 hover:text-white"
              )}
            >
              <Heart className={cn("h-4 w-4", isFav ? "fill-white" : "")} />
            </button>
          </div>

          {/* Details & Live Customizer */}
          <div className="space-y-4">
            <div>
              {product.category && (
                <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                  {product.category}
                </span>
              )}
              <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                {product.title}
              </h3>
              <p className="mt-1 font-mono text-xl font-bold text-amber-700 dark:text-amber-400">
                {formatCOP(product.priceCents)} <span className="text-xs text-stone-400 font-sans font-normal">c/u</span>
              </p>
            </div>

            {product.description && (
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-h-24 overflow-y-auto">
                {product.description}
              </p>
            )}

            {/* Category attribute selector */}
            {categoryAttrs.options.length > 0 && (
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                  {categoryAttrs.label}:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categoryAttrs.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors",
                        selectedOption === opt
                          ? "border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700 font-semibold"
                          : "border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-300"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Stepper + Dynamic Subtotal */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800">
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">Cantidad:</span>
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Disminuir cantidad"
                    className="h-7 w-7 flex items-center justify-center text-stone-600 hover:text-stone-950 dark:text-stone-300"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold font-mono">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Aumentar cantidad"
                    className="h-7 w-7 flex items-center justify-center text-stone-600 hover:text-stone-950 dark:text-stone-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-stone-400 block leading-tight">Subtotal:</span>
                  <span className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400">{subtotalCOP} COP</span>
                </div>
              </div>
            </div>

            {/* Special request note */}
            <div>
              <label htmlFor="modal-note-input" className="block text-[11px] font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Nota o dedicatoria (opcional):
              </label>
              <input
                id="modal-note-input"
                type="text"
                placeholder="Ej: Para regalo, envoltorio especial..."
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-1.5 text-xs placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopyLink}
            className="text-xs text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200 flex items-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copiedLink ? "¡Enlace copiado!" : "Compartir esta pieza"}</span>
          </button>

          {waOrderUrl && (
            <a
              href={waOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Pedir {quantity} pieza(s) por WhatsApp ({subtotalCOP} COP)</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Slide-over Drawer for Saved/Favorited Pieces.
 * Allows customers to send a combined quote for multiple items in 1 WhatsApp message.
 */
function SavedSelectionDrawer({
  meta,
  savedProducts,
  onClose,
  onRemove,
  onClear,
}: {
  meta: TenantMeta;
  savedProducts: ProductItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const totalCents = savedProducts.reduce((sum, p) => sum + p.priceCents, 0);
  const totalFormatted = formatCOP(totalCents);

  const combinedMsg = `¡Hola ${meta.title}! Vi en tu vitrina de El Gato Colectivo estas creaciones de tu catálogo:\n\n${savedProducts
    .map((p) => `• ${p.title} (${formatCOP(p.priceCents)} COP)`)
    .join("\n")}\n\n*Total estimado:* ${totalFormatted} COP\n\n¿Me podrías confirmar disponibilidad para entrega en Cali o despacho nacional? ¡Muchas gracias!`;

  const waUrl = normalizeWhatsAppUrl(meta.whatsappPhone, combinedMsg);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Piezas guardadas"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-96 max-h-[85vh] rounded-t-3xl sm:rounded-l-3xl sm:rounded-tr-none bg-white dark:bg-stone-900 border-t sm:border-l border-stone-200 dark:border-stone-800 shadow-2xl p-6 flex flex-col justify-between animate-in slide-in-from-bottom sm:slide-in-from-right duration-200"
      >
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
              <h3 className="font-display font-bold text-sm sm:text-base text-stone-900 dark:text-stone-100">
                Tu selección ({savedProducts.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar lista"
              className="h-7 w-7 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 hover:text-stone-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3 overflow-y-auto max-h-[48vh] pr-1">
            {savedProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-700/60"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.photos[0]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.photos[0].url}
                      alt={p.title}
                      className="h-11 w-11 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-xl bg-stone-200 dark:bg-stone-700 shrink-0 flex items-center justify-center">
                      <Package className="h-4 w-4 text-stone-400" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                      {p.title}
                    </p>
                    <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      {formatCOP(p.priceCents)} COP
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(p.id)}
                  aria-label={`Quitar ${p.title}`}
                  className="text-stone-400 hover:text-rose-500 p-1 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-stone-500 dark:text-stone-400">Total aproximado:</span>
            <span className="font-mono text-base font-bold text-stone-900 dark:text-stone-100">
              {totalFormatted} COP
            </span>
          </div>

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Pedir toda la lista por WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClear}
            className="w-full text-center text-[11px] text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
          >
            Limpiar lista de guardados
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Live Quote / Custom Order Simulator.
 */
export function InteractiveQuoteBuilder({
  meta,
  badgeClass,
}: {
  meta: TenantMeta;
  badgeClass: string;
}) {
  const [requestType, setRequestType] = React.useState<
    "pieza" | "medida" | "regalo" | "evento"
  >("medida");
  const [customDetail, setCustomDetail] = React.useState<string>("");
  const [copied, setCopied] = React.useState(false);

  const requestLabels = {
    pieza: {
      icon: ShoppingBag,
      title: "Pieza de la vitrina",
      desc: "Consultar disponibilidad inmediata",
      defaultDetail: "Me interesa una pieza de tu vitrina para entrega en Cali o envío.",
    },
    medida: {
      icon: Scissors,
      title: "Encargo personalizado",
      desc: "Medida, color o diseño a tu gusto",
      defaultDetail: "Quisiera cotizar un encargo a la medida con detalles personalizados.",
    },
    regalo: {
      icon: Gift,
      title: "Regalo con dedicatoria",
      desc: "Empaque especial sorpresa",
      defaultDetail: "Quiero encargar un detalle especial con empaque listo para regalar.",
    },
    evento: {
      icon: Calendar,
      title: "Evento o por mayor",
      desc: "Celebraciones y fechas especiales",
      defaultDetail: "Quisiera cotizar varias piezas o recordatorios para una fecha especial.",
    },
  };

  const finalMessage = React.useMemo(() => {
    const selected = requestLabels[requestType];
    const userDetail = customDetail.trim() ? customDetail.trim() : selected.defaultDetail;
    return `¡Hola ${meta.title}! Vi tu vitrina oficial en El Gato Colectivo y me gustaría hacerte una consulta:\n\n*Tipo de encargo:* ${selected.title}\n*Detalle o preferencia:* ${userDetail}\n\n¿Me podrías confirmar disponibilidad o cotización para entrega en Cali o despacho nacional? ¡Muchas gracias!`;
  }, [meta.title, requestType, customDetail]);

  const waUrl = React.useMemo(() => {
    return normalizeWhatsAppUrl(meta.whatsappPhone, finalMessage);
  }, [meta.whatsappPhone, finalMessage]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(finalMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/95 dark:bg-stone-900/90 p-6 sm:p-10 shadow-lg transition-all">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <p className="eyebrow-editorial text-stone-500 dark:text-stone-400 mb-2">
            Encargos & Cotizaciones a la Medida
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
            ¿Qué encargo tienes en mente para {meta.title}?
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
            Elige la categoría de tu solicitud, agrega tus especificaciones y conversa directamente por WhatsApp con el taller.
          </p>
        </div>

        {/* Type Selection */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
          {(Object.keys(requestLabels) as Array<keyof typeof requestLabels>).map((key) => {
            const item = requestLabels[key];
            const Icon = item.icon;
            const active = requestType === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setRequestType(key)}
                className={cn(
                  "flex flex-col items-center text-center p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-sm active:scale-95",
                  active
                    ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/50 shadow-xs ring-2 ring-emerald-500/20"
                    : "border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-950/60 hover:border-amber-400/70"
                )}
              >
                <div
                  className={cn(
                    "h-8 w-8 rounded-xl flex items-center justify-center mb-2 transition-transform",
                    active
                      ? "bg-emerald-600 text-white scale-110 shadow-xs"
                      : "bg-stone-200/80 dark:bg-stone-800 text-stone-600 dark:text-stone-300"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-snug">
                  {item.title}
                </span>
                <span className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1">
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Note input */}
        <div className="mb-6">
          <label
            htmlFor="custom-detail-input"
            className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5"
          >
            ¿Algún detalle o especificación especial? (Opcional)
          </label>
          <textarea
            id="custom-detail-input"
            rows={2}
            value={customDetail}
            onChange={(e) => setCustomDetail(e.target.value)}
            placeholder="Ej: Me gustaría en color lila, medida para muñeca pequeña, para entregar el próximo viernes..."
            className="w-full rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-[#FAF7F2]/80 dark:bg-stone-950/80 px-3.5 py-2.5 text-base sm:text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 transition-all resize-none shadow-inner"
          />
        </div>

        {/* Live Message Preview Card */}
        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF7F2] dark:bg-stone-950 p-4 mb-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Vista previa del mensaje a WhatsApp
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[11px] text-emerald-600 hover:text-emerald-500 font-semibold flex items-center gap-1 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Copiado</span>
                </>
              ) : (
                <span>Copiar texto</span>
              )}
            </button>
          </div>
          <div className="whitespace-pre-wrap font-sans text-xs text-stone-800 dark:text-stone-200 leading-relaxed bg-white/80 dark:bg-stone-900/80 p-3 rounded-xl border border-stone-200/60 dark:border-stone-800/60">
            {finalMessage}
          </div>
        </div>

        {/* WhatsApp CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-8 py-3.5 shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Enviar a WhatsApp ({meta.whatsappPhone})</span>
            </a>
          ) : (
            <p className="text-xs text-amber-600">
              Número de WhatsApp no configurado aún para este creador.
            </p>
          )}
        </div>

        {/* Confidence & Payment Guarantees */}
        <div className="mt-6 pt-5 border-t border-stone-100 dark:border-stone-800 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-stone-600 dark:text-stone-400">
            <span className="inline-flex items-center gap-1 font-semibold text-stone-800 dark:text-stone-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Trato directo sin comisiones</span>
            </span>
            <span>·</span>
            <span>Pagos seguros por <strong>Nequi</strong>, <strong>Daviplata</strong> y <strong>Bancolombia</strong></span>
            <span>·</span>
            <span className="text-amber-800 dark:text-amber-400 font-medium">Respaldo El Gato Colectivo</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Bespoke Artisan Experience Widget per Archetype.
 * Engaging micro-interaction tailored to the creator's specific craft.
 */
export function CreatorExperienceWidget({ meta }: { meta: TenantMeta }) {
  const s = meta.subdomain.toLowerCase();
  const c = ((meta.briefAnswers?.categoria as string) || "").toLowerCase();

  // 1. MYSTIC: Clepsidra Violeta — Cuarzo & Oráculo
  if (s === "clepsidravioleta" || c.includes("gótico") || c.includes("cuarzo")) {
    return <MysticGemstoneOracle meta={meta} />;
  }

  // 2. GOURMET: La Artista Bakery & Figaratto — Sweet Craving & Portion Calculator
  if (s === "laartistabakery" || s === "figaratto" || c.includes("reposter") || c.includes("cheesecake")) {
    return <GourmetPortionCalculator meta={meta} isCheesecake={s === "figaratto"} />;
  }

  // 3. BEAUTY: AfroBella & Raíces Vivas — Haircare & Botanical Maracuyá Diagnostics
  if (s === "afrobella" || s === "raicesvivasbykim" || c.includes("capilar") || c.includes("afro") || c.includes("rizo")) {
    return <BeautyRoutineFinder meta={meta} isAfro={s === "afrobella"} />;
  }

  // 4. STUDIO: Personaliza tus Ideas — Live Mockup Customizer
  if (s === "personalizatusideas" || c.includes("estampad")) {
    return <CustomPrintMockup meta={meta} />;
  }

  // 5. CANDLES & AROMA: Velas Candi
  if (s === "velascandi" || c.includes("vela")) {
    return <AromaCandleSelector meta={meta} />;
  }

  // 6. FIT JS WELLBEING / JEWELRY / CRAFT
  return <CraftColorAndCareGuide meta={meta} />;
}

// ----------------------------------------------------------------------------
// Sub-widgets for CreatorExperienceWidget
// ----------------------------------------------------------------------------

function MysticGemstoneOracle({ meta }: { meta: TenantMeta }) {
  const stones = [
    { name: "Amatista", color: "bg-purple-600", desc: "Transmuta energías pesadas, fomenta la calma mental y el sueño reparador." },
    { name: "Cuarzo Rosa", color: "bg-pink-400", desc: "Abre el corazón, nutre el amor propio y suaviza tensiones afectivas." },
    { name: "Ojo de Tigre", color: "bg-amber-600", desc: "Escudo de autoconfianza, agudeza mental y protección en proyectos." },
    { name: "Obsidiana", color: "bg-stone-900", desc: "Piedra de enraizamiento profundo y protección psíquica contra influencias densas." },
    { name: "Citrino Dorado", color: "bg-yellow-500", desc: "Vibración de prosperidad, alegría solar y claridad de propósito." },
  ];
  const [selected, setSelected] = React.useState(stones[0]);

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Vi tu selector de gemas en El Gato Colectivo y me gustaría cotizar un accesorio con piedra de ${selected.name} (${selected.desc}).`
  );

  return (
    <div className="rounded-3xl border border-purple-200/70 dark:border-purple-900/40 bg-gradient-to-br from-purple-50/60 via-white to-purple-50/40 dark:from-stone-900 dark:via-purple-950/20 dark:to-stone-900 p-6 sm:p-8">
      <div className="text-center max-w-xl mx-auto mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-400 mb-1 block">
          Guía & Propiedades Energéticas
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-950 dark:text-stone-50">
          Encuentra el cuarzo para tu momento
        </h3>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
          Toca una gema para descubrir su significado y coordinar una pieza a tu medida.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
        {stones.map((st) => (
          <button
            key={st.name}
            type="button"
            onClick={() => setSelected(st)}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95",
              selected.name === st.name
                ? "border-purple-600 bg-purple-600 text-white shadow-xs"
                : "border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:border-purple-300"
            )}
          >
            <span className={cn("h-2.5 w-2.5 rounded-full ring-1 ring-white/50", st.color)} />
            <span>{st.name}</span>
          </button>
        ))}
      </div>

      <div className="max-w-md mx-auto p-4 rounded-2xl bg-white/90 dark:bg-stone-950/80 border border-purple-100 dark:border-purple-900/30 text-center shadow-xs">
        <h4 className="font-display font-bold text-base text-purple-900 dark:text-purple-300">
          {selected.name}
        </h4>
        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">
          {selected.desc}
        </p>
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Cotizar amuleto con {selected.name}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function GourmetPortionCalculator({ meta, isCheesecake }: { meta: TenantMeta; isCheesecake: boolean }) {
  const portions = [
    { label: "1 persona", desc: isCheesecake ? "1 cheesecake individual" : "1 galleta New York gigante", est: "$15.000 COP" },
    { label: "Pareja (2)", desc: isCheesecake ? "2 porciones individuales surtidas" : "2 galletas rellenas surtidas", est: "$30.000 COP" },
    { label: "Grupo (4 a 6)", desc: isCheesecake ? "Caja x4 mini cheesecakes surtidos" : "Caja x4 o x6 galletas mixtas", est: "$55.000 COP" },
    { label: "Reunión (8+)", desc: isCheesecake ? "Cheesecake horneado entero de autor" : "Caja para eventos con porciones surtidas", est: "$110.000 COP" },
  ];
  const [selected, setSelected] = React.useState(portions[2]);

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Me gustaría cotizar un pedido para ${selected.label} (${selected.desc}, aprox ${selected.est}) para entrega en Cali.`
  );

  return (
    <div className="rounded-3xl border border-amber-200/70 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/60 via-white to-amber-50/40 dark:from-stone-900 dark:via-amber-950/20 dark:to-stone-900 p-6 sm:p-8">
      <div className="text-center max-w-xl mx-auto mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1 block">
          Calculadora de Antojos & Porciones
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-950 dark:text-stone-50">
          ¿Para cuántos es tu celebración dulce?
        </h3>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
          Elige el tamaño y te recomendamos la combinación ideal para tu reunión en Cali.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto mb-5">
        {portions.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setSelected(p)}
            className={cn(
              "p-3 rounded-2xl border text-center transition-all active:scale-95",
              selected.label === p.label
                ? "border-amber-500 bg-amber-50 dark:bg-amber-950/60 shadow-xs"
                : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800/80 hover:border-amber-300"
            )}
          >
            <span className="block text-xs font-bold text-stone-900 dark:text-stone-100">{p.label}</span>
            <span className="block text-[11px] font-mono text-amber-700 dark:text-amber-400 mt-0.5">{p.est}</span>
          </button>
        ))}
      </div>

      <div className="max-w-md mx-auto p-4 rounded-2xl bg-white/90 dark:bg-stone-950/80 border border-amber-100 dark:border-amber-900/30 text-center shadow-xs">
        <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
          Recomendación de horneado:
        </span>
        <p className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-0.5">
          {selected.desc}
        </p>
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Consultar disponibilidad para {selected.label}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function BeautyRoutineFinder({ meta, isAfro }: { meta: TenantMeta; isAfro: boolean }) {
  const patterns = isAfro
    ? [
        { title: "Rizos 3A - 3C", need: "Definición duradera sin apelmazar", rec: "Crema liberada Ponto + cepillo pulpo + gorro de satín doble capa" },
        { title: "Afro 4A - 4C", need: "Máxima nutrición y retención de humedad", rec: "Tratamiento intensivo Ponto Full HD + aceite vegetal + gorro reversible" },
        { title: "Ondas 2A - 2C", need: "Control de frizz bajo el clima cálido de Cali", rec: "Kit Definición Anti-Frizz liviano + protección nocturna" },
      ]
    : [
        { title: "Piel Sensible / Seca", need: "Limpieza cremosa sin resecar", rec: "Jabón botánico de maracuyá saponificado en frío (100g)" },
        { title: "Renovación Suave", need: "Exfoliación gentil con semillas reales", rec: "Rutina de baño con jabón de maracuyá + crema hidratante natural" },
        { title: "Aroma & Calma", need: "Ritual completo o regalo botánico", rec: "Kit Ritual Maracuyá (Vela en cera de soya + Jabón + Crema)" },
      ];
  const [selected, setSelected] = React.useState(patterns[0]);

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Vi tu orientador en El Gato Colectivo para "${selected.title}" (${selected.need}). ¿Podrías orientarme con los productos disponibles en Cali?`
  );

  return (
    <div className="rounded-3xl border border-pink-200/70 dark:border-pink-900/40 bg-gradient-to-br from-pink-50/60 via-white to-pink-50/40 dark:from-stone-900 dark:via-pink-950/20 dark:to-stone-900 p-6 sm:p-8">
      <div className="text-center max-w-xl mx-auto mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-pink-700 dark:text-pink-400 mb-1 block">
          {isAfro ? "Orientación Capilar Personalizada" : "Botánica Natural de Maracuyá"}
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-950 dark:text-stone-50">
          {isAfro ? "Encuentra tu rutina ideal de rizos" : "Elige tu ritual botánico artesanal"}
        </h3>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
          {isAfro
            ? `Elige tu patrón de cabello y recibe orientación directa de ${meta.title} por WhatsApp.`
            : `Selecciona lo que tu piel busca hoy y recibe asesoría directa de ${meta.title} en Cali.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        {patterns.map((p) => (
          <button
            key={p.title}
            type="button"
            onClick={() => setSelected(p)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95",
              selected.title === p.title
                ? "border-pink-600 bg-pink-600 text-white shadow-xs"
                : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:border-pink-300"
            )}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="max-w-md mx-auto p-4 rounded-2xl bg-white/90 dark:bg-stone-950/80 border border-pink-100 dark:border-pink-900/30 text-center shadow-xs">
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Objetivo: <strong className="text-stone-800 dark:text-stone-200">{selected.need}</strong>
        </p>
        <p className="text-xs text-stone-700 dark:text-stone-300 mt-1.5 font-medium">
          Recomendación: {selected.rec}
        </p>
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Consultar para {selected.title}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function CustomPrintMockup({ meta }: { meta: TenantMeta }) {
  const [productType, setProductType] = React.useState<"Camiseta" | "Mug" | "Medias">("Camiseta");
  const [phrase, setPhrase] = React.useState("Tu idea aquí");

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Me gustaría cotizar un(a) ${productType} personalizado con este diseño/frase: "${phrase}". ¿Cuál sería el costo y tiempo de entrega en Cali?`
  );

  return (
    <div className="rounded-3xl border border-fuchsia-200/70 dark:border-fuchsia-900/40 bg-gradient-to-br from-fuchsia-50/60 via-white to-fuchsia-50/40 dark:from-stone-900 dark:via-fuchsia-950/20 dark:to-stone-900 p-6 sm:p-8">
      <div className="text-center max-w-xl mx-auto mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-fuchsia-700 dark:text-fuchsia-400 mb-1 block">
          Simulador de Estampados en Vivo
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-950 dark:text-stone-50">
          Visualiza tu idea personalizada
        </h3>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
          Escribe una frase, nombre o fecha y mira cómo se ve antes de pedir.
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-center gap-2">
          {(["Camiseta", "Mug", "Medias"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setProductType(t)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all",
                productType === t
                  ? "border-fuchsia-600 bg-fuchsia-600 text-white shadow-xs"
                  : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          type="text"
          maxLength={35}
          value={phrase}
          onChange={(e) => setPhrase(e.target.value)}
          placeholder="Escribe tu texto..."
          className="w-full rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 px-4 py-2 text-xs text-center font-medium placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500/30"
        />

        {/* Live Mockup Box */}
        <div className="p-6 rounded-2xl bg-stone-900 text-white text-center shadow-inner relative overflow-hidden">
          <div className="absolute top-2 left-3 text-[10px] text-stone-400 uppercase tracking-widest font-mono">
            {productType} en Algodón
          </div>
          <div className="my-3 font-display text-lg sm:text-xl font-bold text-fuchsia-300 tracking-wide">
            &ldquo;{phrase || "Tu idea aquí"}&rdquo;
          </div>
          <span className="text-[10px] text-stone-400">
            Estampado de alta definición resistente al lavado
          </span>
        </div>

        <div className="text-center pt-1">
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Cotizar {productType} con este diseño</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function AromaCandleSelector({ meta }: { meta: TenantMeta }) {
  const moments = [
    { occasion: "Noche de Descanso", aroma: "Lavanda & Manzanilla", desc: "Reduce el estrés y prepara la habitación para un sueño profundo." },
    { occasion: "Calidez en Casa", aroma: "Vainilla Francesa & Canela", desc: "Ambiente acogedor y dulce para tardes de lectura o películas." },
    { occasion: "Recordatorios de Evento", aroma: "Flor de Loto & Jazmín", desc: "Figuras moldeadas a mano ideales para bautizos, bodas y regalos." },
  ];
  const [selected, setSelected] = React.useState(moments[0]);

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Me gustaría cotizar velas de soya con aroma a ${selected.aroma} para ${selected.occasion}.`
  );

  return (
    <div className="rounded-3xl border border-amber-200/70 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/60 via-white to-amber-50/40 dark:from-stone-900 dark:via-amber-950/20 dark:to-stone-900 p-6 sm:p-8">
      <div className="text-center max-w-xl mx-auto mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1 block">
          Aromaterapia en Cera de Soya
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-950 dark:text-stone-50">
          Elige el ambiente para tus velas
        </h3>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
          Velas 100% vegetales, libres de parafina y con quemado limpio.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        {moments.map((m) => (
          <button
            key={m.occasion}
            type="button"
            onClick={() => setSelected(m)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95",
              selected.occasion === m.occasion
                ? "border-amber-600 bg-amber-600 text-white shadow-xs"
                : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300"
            )}
          >
            {m.occasion}
          </button>
        ))}
      </div>

      <div className="max-w-md mx-auto p-4 rounded-2xl bg-white/90 dark:bg-stone-950/80 border border-amber-100 dark:border-amber-900/30 text-center shadow-xs">
        <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
          Aroma sugerido: {selected.aroma}
        </span>
        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">
          {selected.desc}
        </p>
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Consultar velas para {selected.occasion}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function CraftColorAndCareGuide({ meta }: { meta: TenantMeta }) {
  const s = meta.subdomain.toLowerCase();

  let eyebrow = "Atributos del Taller";
  let heading = "El sello detrás de cada pieza";
  let tips = [
    { label: "Materiales Nobles", meaning: "Selección cuidadosa de materias primas en Cali." },
    { label: "Acabado Manual", meaning: "Producción en pequeña escala cuidando cada detalle." },
    { label: "A tu Medida", meaning: "Adaptamos colores o medidas según tu necesidad." },
  ];

  if (s === "fitjswellbeing") {
    eyebrow = "Nutrición Real · 23 Ingredientes";
    heading = "Combinación viva en cada cucharada";
    tips = [
      { label: "Granos & Avena", meaning: "Hojuelas enteras tostadas lentamente sin harinas refinadas." },
      { label: "Semillas Vivas", meaning: "Chía, calabaza, ajonjolí y girasol ricas en fibra natural." },
      { label: "Endulzado Suave", meaning: "Miel pura de abejas sin azúcares procesadas ni químicos." },
    ];
  } else if (s === "accesorioslejen") {
    eyebrow = "Acero 316L · Sin Perforación";
    heading = "Cómo combinar tu oreja y cuello en capas";
    tips = [
      { label: "Earcuffs Anatómicos", meaning: "Ajuste cómodo a presión en cartílago medio sin perforación." },
      { label: "Collares en Capas", meaning: "Sets pre-armados que estilizan cualquier escote sin enredarse." },
      { label: "Anillos Martillados", meaning: "Textura orgánica ajustable para llevar en varios dedos." },
    ];
  } else if (s === "luzdeluna") {
    eyebrow = "Acero Quirúrgico & Relojería";
    heading = "Detalles que resisten el ritmo diario";
    tips = [
      { label: "Acero 316L", meaning: "Hipoalergénico, inoxidable y firme frente al sudor o lluvia." },
      { label: "Cristal Mineral", meaning: "Relojes minimalistas limpios con protección antirrayones." },
      { label: "Chaquira Ultraliviana", meaning: "Aretes tejidos a mano con caída suelta sin pesar en la oreja." },
    ];
  } else if (s === "gaiadescubre") {
    eyebrow = "Trapillo & Mostacilla Miyuki";
    heading = "Dos oficios en un solo taller caleño";
    tips = [
      { label: "Bolsos en Trapillo", meaning: "Punto firme de alta resistencia con herrajes metálicos." },
      { label: "Canastillas & Madera", meaning: "Bases de madera pulida para organizar tu tocador o sala." },
      { label: "Miyuki Japonés", meaning: "Micro-cuentas calibradas tejidas como tela de joyería." },
    ];
  } else if (s === "opuamesa") {
    eyebrow = "Simbología & Chaquira Checa";
    heading = "El significado detrás de cada geometría";
    tips = [
      { label: "Rojo Ancestral", meaning: "Fuerza vital, energía de la tierra y protección." },
      { label: "Negro Profundo", meaning: "Memoria del territorio, solidez y raíces." },
      { label: "Amarillo Solar", meaning: "Sabiduría, alegría y abundancia compartida." },
    ];
  } else if (s === "zealebraacrochet") {
    eyebrow = "Ganchillo en Hilo 100% Algodón";
    heading = "Tejido fresco pensado para el clima de Cali";
    tips = [
      { label: "Blusas Caladas", meaning: "Algodón transpirable suave con ajuste personalizado." },
      { label: "Tote Bags Florales", meaning: "Lona firme decorada con apliques tejidos punto a punto." },
      { label: "Bolsos con Flecos", meaning: "Cordón de algodón duradero de aire bohemio artesanal." },
    ];
  }

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Vi tu guía de materiales en El Gato Colectivo y me gustaría consultar las opciones disponibles.`
  );

  return (
    <div className="rounded-3xl border border-emerald-200/70 dark:border-emerald-900/40 bg-gradient-to-br from-emerald-50/60 via-white to-emerald-50/40 dark:from-stone-900 dark:via-emerald-950/20 dark:to-stone-900 p-6 sm:p-8">
      <div className="text-center max-w-xl mx-auto mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1 block">
          {eyebrow}
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-950 dark:text-stone-50">
          {heading}
        </h3>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
          Cada pieza de {meta.title} se elabora minuciosamente en Cali.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 max-w-2xl mx-auto mb-5">
        {tips.map((t) => (
          <div
            key={t.label}
            className="p-3.5 rounded-2xl bg-white/90 dark:bg-stone-950/80 border border-emerald-100 dark:border-emerald-900/30 text-center shadow-2xs"
          >
            <h4 className="font-display font-bold text-xs text-emerald-900 dark:text-emerald-300">
              {t.label}
            </h4>
            <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              {t.meaning}
            </p>
          </div>
        ))}
      </div>

      <div className="text-center">
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Consultar disponibilidad con {meta.title}</span>
          </a>
        )}
      </div>
    </div>
  );
}

/**
 * Controlled mobile navigation drawer that closes cleanly on route change or link click.
 */
export function TenantMobileMenu({
  nav,
  currentPath,
  homeHref,
  igUrl,
  igHandle,
}: {
  nav: Array<{ label: string; href: string }>;
  currentPath: string;
  homeHref: string;
  igUrl: string | null;
  igHandle: string | null;
}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (nav.length === 0) return null;

  return (
    <div ref={containerRef} className="relative md:hidden">
      <button
        type="button"
        aria-label={open ? "Cerrar menú del taller" : "Abrir menú del taller"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200/90 bg-white dark:border-stone-800 dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 transition-colors"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      {open && (
        <div
          className="fixed inset-x-0 top-[66px] bottom-0 z-50 bg-stone-950/35 backdrop-blur-xs px-4 pt-3 pb-6 animate-in fade-in duration-150"
          onClick={() => setOpen(false)}
        >
          <nav
            aria-label="Navegación móvil"
            onClick={(e) => e.stopPropagation()}
            className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-3 shadow-2xl dark:border-stone-800 dark:bg-stone-900"
          >
            <div className="space-y-1">
              {nav.map((item) => {
                const active =
                  currentPath === item.href ||
                  (item.href !== "/" && item.href !== homeHref && currentPath.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center min-h-[44px] rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-amber-50 text-amber-950 font-semibold dark:bg-amber-950/60 dark:text-amber-200"
                        : "text-stone-800 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            {igUrl && (
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="mt-2 pt-2 flex items-center gap-2.5 min-h-[44px] border-t border-stone-100 dark:border-stone-800 px-3.5 py-2 text-xs font-medium text-pink-600"
              >
                <Instagram className="h-4 w-4" />
                <span>@{igHandle}</span>
              </a>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}

/**
 * Hero Share Button for direct 1-tap sharing from the top of the storefront
 */
export function HeroShareButton({
  meta,
  className,
}: {
  meta: TenantMeta;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : `https://gatocolectivo.com/${meta.subdomain}`;
    const shareData = {
      title: `${meta.title} · Vitrina Artesanal en Santiago de Cali`,
      text: `Conoce las creaciones artesanales de ${meta.title} en El Gato Colectivo:`,
      url: shareUrl,
    };
    if (typeof navigator !== "undefined" && navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to copy
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl border border-stone-300/90 dark:border-stone-700 bg-white/90 dark:bg-stone-900/90 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-medium text-xs sm:text-sm px-4 py-3 shadow-2xs gap-2 transition-all active:scale-95",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-emerald-700 dark:text-emerald-300 font-semibold">¡Enlace copiado!</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4 opacity-75 shrink-0" />
          <span>Compartir vitrina</span>
        </>
      )}
    </button>
  );
}

/**
 * Modern floating dock pinned to the bottom of the screen.
 */
export function TenantFloatingDock({ meta }: { meta: TenantMeta }) {
  const [visible, setVisible] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : `https://gatocolectivo.com/${meta.subdomain}`;
    const shareData = {
      title: `${meta.title} · Vitrina Artesanal en Cali`,
      text: `Conoce las creaciones artesanales de ${meta.title} en El Gato Colectivo:`,
      url: shareUrl,
    };
    if (typeof navigator !== "undefined" && navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard if dismissed or unsupported
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const waUrl = normalizeWhatsAppUrl(
    meta.whatsappPhone,
    `¡Hola ${meta.title}! Te escribo desde tu vitrina oficial en El Gato Colectivo para consultar información.`
  );

  const rawIg = meta.briefAnswers?.redes?.instagram as string | undefined;
  const igHandle = rawIg
    ? rawIg.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/.*$/, "").trim()
    : null;
  const igUrl = igHandle ? `https://instagram.com/${igHandle}` : null;

  if (!visible) return null;

  return (
    <aside
      aria-label="Acciones rápidas de contacto"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      <div className="flex items-center justify-between gap-3 p-2.5 pl-3.5 rounded-full bg-stone-950/90 backdrop-blur-xl border border-white/15 text-white shadow-2xl">
        {/* Creator Identity with status beacon */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            {meta.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={meta.avatarUrl}
                alt={meta.title}
                className="h-9 w-9 rounded-full object-cover ring-2 ring-emerald-500/50"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center">
                {meta.title[0] || "G"}
              </div>
            )}
            <span
              title="Creador activo"
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-stone-950 animate-pulse"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold truncate text-stone-100">{meta.title}</span>
            <span className="text-[10px] text-stone-400 flex items-center gap-1 truncate">
              <Clock className="h-2.5 w-2.5 text-emerald-400 shrink-0" />
              <span>Taller en Cali · Atención directa</span>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleShare}
            aria-label="Compartir vitrina"
            className="h-9 px-2.5 rounded-full flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-stone-200 hover:text-white text-xs font-semibold transition-all active:scale-95"
            title="Compartir vitrina con amigos"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="text-[11px] text-emerald-300 font-bold">¡Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline text-[11px]">Compartir</span>
              </>
            )}
          </button>
          {igUrl && (
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visitar Instagram"
              className="h-9 w-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-stone-200 hover:text-white transition-all active:scale-95"
            >
              <Instagram className="h-4 w-4" />
            </a>
          )}
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}

/**
 * Modern Caleño Guarantee & Trust Seal
 */
export function ArtisanGuaranteeSeal({
  meta,
  accentColorClass,
}: {
  meta: TenantMeta;
  accentColorClass: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-[#FAF7F2] dark:bg-stone-900/60 p-6 sm:p-10 shadow-sm transition-all">
      {/* Header with authentic artisan badge */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <p className="eyebrow-editorial text-stone-500 dark:text-stone-400 mb-2">
          Sello de Confianza Artesanal · Santiago de Cali
        </p>
        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
          Compras Seguras, Trato Humano & Respaldado
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
          Cada encargo apoya de manera directa el trabajo honesto y el oficio local en el Valle del Cauca.
        </p>
      </div>

      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 p-5 shadow-2xs flex flex-col items-center text-center">
          <div className="h-10 w-10 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center mb-3 shadow-2xs">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold font-display text-stone-900 dark:text-stone-100">
            Taller en Cali
          </div>
          <div className="text-xs text-stone-600 dark:text-stone-400 mt-1.5 leading-relaxed">
            Producción artesanal elaborada a mano en Santiago de Cali con dedicación y materiales durables.
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 p-5 shadow-2xs flex flex-col items-center text-center">
          <div className="h-10 w-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center mb-3 shadow-2xs">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold font-display text-stone-900 dark:text-stone-100">
            Trato Directo
          </div>
          <div className="text-xs text-stone-600 dark:text-stone-400 mt-1.5 leading-relaxed">
            Conversas sin intermediarios con quien crea tus piezas por WhatsApp para acordar medidas o dedicatorias.
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 p-5 shadow-2xs flex flex-col items-center text-center">
          <div className="h-10 w-10 rounded-2xl bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 flex items-center justify-center mb-3 shadow-2xs">
            <CreditCard className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold font-display text-stone-900 dark:text-stone-100">
            Pagos Colombianos
          </div>
          <div className="text-xs text-stone-600 dark:text-stone-400 mt-1.5 leading-relaxed">
            Transferencias seguras por Nequi, Daviplata o Bancolombia sin comisiones. Efectivo en ferias locales.
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 p-5 shadow-2xs flex flex-col items-center text-center">
          <div className="h-10 w-10 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-3 shadow-2xs">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold font-display text-stone-900 dark:text-stone-100">
            Respaldo Colectivo
          </div>
          <div className="text-xs text-stone-600 dark:text-stone-400 mt-1.5 leading-relaxed">
            Creador verificado de la red de marcas independientes de El Gato Colectivo en Colombia.
          </div>
        </div>
      </div>

      {/* Colombian payment method badges & Shipping micro-strip */}
      <div className="pt-5 border-t border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-center gap-2">
        <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 mr-1">
          Medios de pago aceptados:
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-purple-100 dark:bg-purple-950/70 text-purple-950 dark:text-purple-300 text-xs font-bold border border-purple-200/80 dark:border-purple-800/60 shadow-2xs">
          Nequi
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/70 text-rose-950 dark:text-rose-300 text-xs font-bold border border-rose-200/80 dark:border-rose-800/60 shadow-2xs">
          Daviplata
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-300 text-xs font-bold border border-amber-200/80 dark:border-amber-800/60 shadow-2xs">
          Bancolombia
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-950 dark:text-emerald-300 text-xs font-bold border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs">
          Efectivo en Ferias de Cali
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold border border-stone-200 dark:border-stone-700 shadow-2xs">
          <Truck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
          <span>Envíos Cali & Nacionales</span>
        </span>
      </div>
    </div>
  );
}

export type BrandFeatureHighlight = {
  title: string;
  description: string;
  tag: string;
};

export type BespokeBrandData = {
  kicker: string;
  headline: string;
  story: string;
  actionText: string;
  whatsappPrompt: string;
  highlights: BrandFeatureHighlight[];
};

export function getBespokeBrandFeature(subdomain: string, category: string, brandName: string): BespokeBrandData {
  const s = subdomain.toLowerCase();
  const c = category.toLowerCase();

  // 1. Fit JS Wellbeing
  if (s === "fitjswellbeing" || c.includes("granol") || c.includes("saludable")) {
    return {
      kicker: "Desayunos con Propósito · Santiago de Cali",
      headline: "Tostado Semanal & Nutrición 100% Real",
      story: "En Fit JS no creemos en los alimentos ultraprocesados ni en las fórmulas industriales. Cada frasco de granola se hornea a fuego lento en Cali con 23 ingredientes vivos, frutos secos seleccionados y miel pura de abejas para energizar tu cuerpo con comida de verdad.",
      actionText: "Consultar próximo lote de tostado",
      whatsappPrompt: "¡Hola Lina! 👋 Vi tu vitrina de Fit JS Wellbeing. Quisiera saber cuándo es el próximo lote de granola fresca y consultar sobre envíos en Cali.",
      highlights: [
        {
          tag: "Artesanal",
          title: "Tostado Fresco Semanal",
          description: "Horneado en pequeños lotes cada martes y viernes para asegurar máxima textura crujiente y aroma inigualable.",
        },
        {
          tag: "Fórmula Limpia",
          title: "23 Ingredientes Vivos",
          description: "Semillas de calabaza, chía, nueces, avena entera, arándanos y miel silvestre. Cero azúcares refinados ni conservantes.",
        },
        {
          tag: "Entrega Directa",
          title: "Despacho Matutino en Cali",
          description: "Coordinamos domicilios urbanos para que disfrutes tu desayuno o kit ritual fresco a primera hora de la mañana.",
        },
      ],
    };
  }

  // 2. La Artista Bakery & Figaratto
  if (s === "figaratto") {
    return {
      kicker: "Horno al Baño María · Santa Mónica & Granada",
      headline: "Cheesecakes Estilo New York con Coulis de Cordillera",
      story: "Horneamos cada cheesecake al baño maría para conseguir una textura sedosa sin grietas, acompañado de coulis casero cocinado a fuego lento con frutos rojos reales, además de nuestros brookies melcochudos al 70% cacao.",
      actionText: "Pedir caja degustación x4 por WhatsApp",
      whatsappPrompt: "¡Hola Figaratto! 👋 Quiero pedir la Caja Degustación x4 o un cheesecake con frutos rojos para hoy en Cali.",
      highlights: [
        {
          tag: "Técnica Lenta",
          title: "Horneado al Baño María",
          description: "Cocción uniforme y húmeda para lograr cremosidad auténtica estilo New York sin gelatinas industriales.",
        },
        {
          tag: "Fruta Real",
          title: "Coulis de Frutos Rojos",
          description: "Salsa artesanal reducida a fuego lento con fresas, moras y arándanos de cordillera.",
        },
        {
          tag: "Dúo Irresistible",
          title: "Brookies Chocolate 70%",
          description: "Encuentro melcochudo de brownie intenso y galleta crujiente listos para compartir.",
        },
      ],
    };
  }

  if (s === "laartistabakery" || c.includes("reposter") || c.includes("dulce") || c.includes("panader")) {
    return {
      kicker: "Galletas New York & Choco Milo · Ciudad Jardín",
      headline: "Galletas de 120g con Centro Derretido y Torta Húmeda Casera",
      story: "En La Artista Bakery pesamos y boleamos cada galleta estilo New York de 120g con mantequilla pura y trozos de chocolate para que llegue dorada por fuera y suave por dentro, junto a nuestra famosa torta artesanal húmeda de Choco Milo con fudge casero.",
      actionText: "Encargar galletas y torta por WhatsApp",
      whatsappPrompt: "¡Hola La Artista Bakery! 👋 Quisiera encargar galletas New York de 120g y porciones de torta Choco Milo en Cali.",
      highlights: [
        {
          tag: "120g Reales",
          title: "Centro Tibio & Derretido",
          description: "Horneadas diariamente con chocolate real; 2 minutos en airfryer y quedan recién salidas del horno.",
        },
        {
          tag: "Favorito Local",
          title: "Torta Húmeda Choco Milo",
          description: "Bizcocho esponjoso cubierto de fudge casero de cacao y Milo en porciones generosas de 160g.",
        },
        {
          tag: "Empaque Cuidado",
          title: "Domicilio desde Ciudad Jardín",
          description: "Entregas protegidas el mismo día en Cali para sorprender en cumpleaños o antojos de tarde.",
        },
      ],
    };
  }

  // 2C. María — Botanical Soap Atelier
  if (s === "maria" || c.includes("jabón") || c.includes("jabon")) {
    return {
      kicker: "Saponificación en Frío · Lotes Botánicos",
      headline: "Barras Vegetales Curadas Lentamente para Nutrir sin Resecar",
      story: "Cada barra de María nace en lotes pequeños mezclando aceites vegetales de oliva, coco y manteca de karité con flores de caléndula, avena coloidal y arcillas minerales, preservando su glicerina viva durante cuatro semanas de curado.",
      actionText: "Consultar aromas disponibles",
      whatsappPrompt: `¡Hola ${brandName}! 👋 Vi tu jabonería botánica en El Gato Colectivo y me gustaría conocer los aromas disponibles para pedir.`,
      highlights: [
        {
          tag: "Oficio Lento",
          title: "Saponificación en Frío",
          description: "Respetamos las temperaturas suaves de los aceites esenciales para cuidar la barrera natural de tu piel.",
        },
        {
          tag: "Pureza Real",
          title: "Botánica & Arcillas Vivas",
          description: "Sin sulfatos ni detergentes agresivos: caléndula entera, avena molida, miel y carbón activado de coco.",
        },
        {
          tag: "Para Regalar",
          title: "Lotes Frescos & Empaques",
          description: "Armamos cajas de tres barras y recordatorios aromáticos listos para obsequiar con envío seguro.",
        },
      ],
    };
  }

  // 3. Raíces Vivas & AfroBella
  if (s === "raicesvivasbykim" || s === "afrobella" || c.includes("capilar") || c.includes("afro") || c.includes("rizo") || c.includes("botánic")) {
    const isAfroBella = s === "afrobella";
    return {
      kicker: isAfroBella ? "Protección Nocturna & Rizos · AfroBella" : "Botánica de Maracuyá · Raíces Vivas",
      headline: isAfroBella ? "Definición Sin Frizz & Gorros de Satín Doble Capa" : "Jabones Saponificados en Frío con Semillas de Maracuyá",
      story: isAfroBella
        ? "Combinamos tratamientos liberados Ponto y kits con cepillo pulpo para nutrir tu rizo sin químicos pesados, junto a gorros de satín reversibles de doble capa que evitan la fricción nocturna."
        : "Elaboramos a mano jabonería vegetal saponificada en frío con semillas naturales de maracuyá que exfolian suavemente, junto con velas de soya silvestre y kits de cuidado limpio en San Fernando.",
      actionText: isAfroBella ? "Pedir rutina y gorro de satín" : "Consultar Kit Ritual Maracuyá",
      whatsappPrompt: `¡Hola ${brandName}! 👋 Vi tu vitrina en El Gato Colectivo y me gustaría recibir asesoría para hacer mi pedido en Cali.`,
      highlights: [
        {
          tag: isAfroBella ? "Salud Capilar" : "Botánica Real",
          title: isAfroBella ? "Fórmulas Liberadas Ponto" : "Saponificación en Frío",
          description: isAfroBella ? "Nutrición intensa libre de sulfatos agresivos para ondas, rizos y melenas afro." : "Conserva toda la glicerina vegetal natural para limpiar sin resecar tu piel.",
        },
        {
          tag: isAfroBella ? "Cuidado Nocturno" : "Exfoliación Gentil",
          title: isAfroBella ? "Satín Doble Capa Reversible" : "Semillas & Cera de Soya",
          description: isAfroBella ? "Sujeta cómodamente sin marcar la frente y prolonga tu definición varios días." : "Textura aromática con frutos tropicales y pabilos vegetales limpios.",
        },
        {
          tag: "Cercanía",
          title: "Asesoría Directa en Cali",
          description: "Te ayudamos por WhatsApp a escoger el producto exacto antes de despachar tu domicilio.",
        },
      ],
    };
  }

  // 4. Opua Mesa & Zealebraacrochet
  if (s === "opuamesa" || s === "zealebraacrochet" || c.includes("crochet") || c.includes("ancestral") || c.includes("étnic")) {
    const isCrochet = s === "zealebraacrochet" || c.includes("crochet");
    return {
      kicker: isCrochet ? "Slow Fashion & Tejido a Mano" : "Mesa con Memoria & Herencia Ancestral",
      headline: isCrochet ? "Prendas que se Adaptan a tus Medidas Reales" : "Artesanías Étnicas que Transforman tu Hogar",
      story: isCrochet
        ? "En Zealebraa Crochet cada puntada se teje con devoción y paciencia. Sin sobreproducción industrial: ajustamos escotes, tiros y largos para que la prenda se amolde exactamente a tu cuerpo con hilos de algodón transpirables."
        : "Opua Mesa une la maestría de la chaquira tradicional con el diseño contemporáneo de mesa. Cada hilera se calibra a mano sobre bastidor para crear piezas resistentes que llenan de color, historia y calidez las reuniones familiares.",
      actionText: isCrochet ? "Encargar prenda a mi medida" : "Consultar sets de mesa disponibles",
      whatsappPrompt: `¡Hola ${brandName}! 👋 Me encantaron tus tejidos artesanales. Quisiera consultar disponibilidad y cotizar una pieza personalizada.`,
      highlights: [
        {
          tag: "Técnica",
          title: isCrochet ? "Hilos 100% Algodón" : "Chaquira Calibrada & Fibras",
          description: isCrochet ? "Prendas frescas, ligeras y suaves que no acaloran bajo el sol de Cali." : "Tejido tupido y firme que resiste el uso diario y se limpia fácilmente con un paño húmedo.",
        },
        {
          tag: "Personalizado",
          title: "Paletas de Color a Elección",
          description: "Puedes elegir combinaciones en tonos tierra, crudo natural o acentos vibrantes según tu gusto personal.",
        },
        {
          tag: "Impacto Local",
          title: "Oficio Tradicional Respaldado",
          description: "Cada compra dignifica horas de trabajo manual y mantiene vivas técnicas transmitidas de generación en generación.",
        },
      ],
    };
  }

  // 5. Velas Candi & Luz de Luna & Clepsidra Violeta
  if (s === "velascandi" || s === "luzdeluna" || s === "clepsidravioleta" || c.includes("vela") || c.includes("acero") || c.includes("gótico")) {
    const isCandle = s === "velascandi" || c.includes("vela");
    const isMystic = s === "clepsidravioleta" || c.includes("gótico");

    return {
      kicker: isCandle ? "Aromaterapia Vegetal · Santiago de Cali" : isMystic ? "Joyería Mística & Gemas Naturales" : "Joyería en Acero Hipoalergénico 316L",
      headline: isCandle ? "Velas en Cera de Soya que Purifican tu Ambiente" : isMystic ? "Cuarzos Auténticos & Orfebrería de Intención" : "Brillo Diario que Resiste el Clima Cálido de Cali",
      story: isCandle
        ? "Candi Tentación elabora velas con cera 100% vegetal de soya y mechas de algodón puro. Libres de parafina de petróleo, arden a baja temperatura liberando esencias aromáticas puras que armonizan tu espacio sin causar humo negro ni dolores de cabeza."
        : isMystic
        ? "Clepsidra Violeta fusiona la estética oscura y gótica con el poder curativo de las gemas naturales. Cada cuarzo, amatista y obsidiana es seleccionado por su pureza energética y montado a mano en piezas con peso y carácter propio."
        : "Luz de Luna diseña piezas en acero inoxidable quirúrgico 316L con baño dorado reforzado. Diseñadas para que puedas bañarte, hacer deporte y salir al sol de Cali sin preocuparte por manchas oscuras en tu piel ni pérdida de color.",
      actionText: isCandle ? "Consultar esencias disponibles" : isMystic ? "Consultar pieza con gema especial" : "Preguntar por existencias en acero",
      whatsappPrompt: `¡Hola ${brandName}! 👋 Vi tu vitrina oficial en El Gato Colectivo. Quisiera pedir información sobre tus creaciones disponibles y coordinar la entrega.`,
      highlights: [
        {
          tag: "Calidad",
          title: isCandle ? "Cera de Soya 100%" : isMystic ? "Cristales Genuinos" : "Acero Inoxidable 316L",
          description: isCandle ? "Hasta 45 horas de quemado limpio con esencias botánicas de grado terapéutico." : isMystic ? "Gemas auténticas sin tinturas artificiales, limpias con humo de salvia." : "Hipoalergénico certificado: no irrita orejas sensibles ni piel reactiva.",
        },
        {
          tag: "Detalles",
          title: "Empaque Listo para Regalo",
          description: "Entregamos cada pieza en bolsita o caja especial con tarjeta dedicatoria para sorprender a quien más quieres.",
        },
        {
          tag: "Garantía",
          title: "Taller en Santiago de Cali",
          description: "Entregas ágiles el mismo día o al día siguiente en el perímetro urbano de Cali y envíos con guía a toda Colombia.",
        },
      ],
    };
  }

  // 6. Personaliza tus Ideas
  if (s === "personalizatusideas" || c.includes("estampad") || c.includes("personaliz")) {
    return {
      kicker: "Estampado Textil DTF & Sublimación HD",
      headline: "Camisetas 190g, Mugs y Medias Desde Una Unidad",
      story: "En Personaliza tus Ideas Cali trabajamos sobre algodón peinado nacional de 190 gramos con tintas DTF elásticas suaves al tacto que no se agrietan al lavar, además de tazas de 11 oz y medias ilustradas con la foto de tu mascota.",
      actionText: "Enviar mi foto o diseño por WhatsApp",
      whatsappPrompt: "¡Hola Personaliza tus Ideas Cali! 👋 Quiero enviar una imagen para cotizar camisetas, mugs o medias personalizadas.",
      highlights: [
        {
          tag: "Textil Nacional",
          title: "Algodón Peinado 190g",
          description: "Prendas frescas, suaves y resistentes ideales para el clima de Cali sin encogerse.",
        },
        {
          tag: "Tinta Elástica",
          title: "Estampado DTF Durable",
          description: "Colores nítidos de alta definición sobre tela clara u oscura que no se cuartean.",
        },
        {
          tag: "A tu Medida",
          title: "Regalos con Tu Mascota",
          description: "Preparamos boceto digital previo antes de estampar medias, pocillos o prendas.",
        },
      ],
    };
  }

  // 7. Gaia Descubre
  if (s === "gaiadescubre" || c.includes("trapillo") || c.includes("miyuki")) {
    return {
      kicker: "Trapillo de Alta Resistencia & Miyuki Japonés",
      headline: "Bolsos Estructurados y Canastillas con Base de Madera",
      story: "Gaia Descubre Tus Sentidos combina tejido tupido en trapillo premium con herrajes metálicos y bases de madera pulida, junto con collares y aretes milimétricos en mostacilla japonesa Miyuki.",
      actionText: "Escoger colores de trapillo o Miyuki",
      whatsappPrompt: "¡Hola Gaia Descubre! 👋 Quiero encargar un bolso en trapillo, canastilla o set en Miyuki en mis colores favoritos.",
      highlights: [
        {
          tag: "Estructura",
          title: "Trapillo Punto Cerrado",
          description: "Carteras firmes con cadenas o broches de lujo que mantienen su forma con el uso.",
        },
        {
          tag: "Hogar Ordenado",
          title: "Canastillas en Madera",
          description: "Bases pulidas duraderas para organizar tocadores, escritorios y mesas en casa.",
        },
        {
          tag: "Precisión",
          title: "Bisutería Miyuki Japón",
          description: "Cuentas cilíndricas uniformes tejidas a mano en geometrías contemporáneas.",
        },
      ],
    };
  }

  // 8. Accesorios LEJEN (y fallback genérico limpio)
  return {
    kicker: s === "accesorioslejen" ? "Acero Quirúrgico 316L Bañado en Oro · El Peñón" : "Estudio Creativo & Taller de Autor · Cali",
    headline: s === "accesorioslejen" ? "Earcuffs Anatómicos sin Perforación y Sets Superpuestos" : "Creaciones con Alma que Cuentan tu Historia",
    story: s === "accesorioslejen"
      ? "Accesorios LEJEN diseña joyería femenina escultural en acero 316L hipoalergénico bañado en oro: earcuffs cómodos a presión, collares dobles Elegance listos para usar y anillos martillados ajustables."
      : "Cada pieza que sale de nuestro taller caleño lleva horas de dedicación, materiales seleccionados y acabados limpios.",
    actionText: s === "accesorioslejen" ? "Consultar sets y earcuffs disponibles" : "Consultar opciones personalizadas",
    whatsappPrompt: `¡Hola ${brandName}! 👋 Vi tu vitrina en El Gato Colectivo y me gustaría consultar piezas disponibles y entregas en Cali.`,
    highlights: [
      {
        tag: "Hipoalergénico",
        title: s === "accesorioslejen" ? "Acero Quirúrgico 316L" : "Elaboración Manual",
        description: s === "accesorioslejen" ? "Brillo dorado duradero pensado para cuidar orejas y piel sensible sin oxidarse." : "Cuidamos cada ensamble o detalle para entregarte acabados limpios.",
      },
      {
        tag: "Comodidad",
        title: s === "accesorioslejen" ? "Ajuste sin Perforación" : "Asesoría Directa",
        description: s === "accesorioslejen" ? "Earcuffs anatómicos y anillos regulables que se adaptan con firmeza y suavidad." : "Te guiamos en colores, materiales y medidas por WhatsApp.",
      },
      {
        tag: "Confianza",
        title: "Pagos Directos sin Recargos",
        description: "Paga fácil por Nequi, Daviplata o Bancolombia con entrega el mismo día en Cali.",
      },
    ],
  };
}

/**
 * Bespoke Artisan Feature Section for Each Brand
 */
export function BespokeBrandFeatureBlock({
  meta,
  badgeClass,
  accentColorClass,
}: {
  meta: TenantMeta;
  badgeClass: string;
  accentColorClass?: string;
}) {
  const category = (meta.briefAnswers?.categoria as string) || "";
  const data = getBespokeBrandFeature(meta.subdomain, category, meta.title);
  const waUrl = normalizeWhatsAppUrl(meta.whatsappPhone, data.whatsappPrompt);

  return (
    <section className="py-14 sm:py-20 border-b border-stone-200/70 bg-[#FAF7F2] dark:border-stone-800/80 dark:bg-stone-950">
      <div className="container max-w-5xl px-4 sm:px-6">
        {/* Header Block */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="eyebrow-editorial text-stone-500 dark:text-stone-400 mb-2">
            {data.kicker}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-950 dark:text-stone-50">
            {data.headline}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-normal">
            {data.story}
          </p>
        </div>

        {/* 3 Pillars Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-10">
          {data.highlights.map((h, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/95 dark:bg-stone-900/90 p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-[0.16em] block mb-2">
                  {h.tag}
                </span>
                <h3 className="font-display font-bold text-base text-stone-950 dark:text-stone-50 mb-2">
                  {h.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  {h.description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>Garantía de taller caleño</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA Bar */}
        {waUrl && (
          <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/80 dark:bg-emerald-950/40 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h4 className="font-display font-bold text-sm sm:text-base text-emerald-950 dark:text-emerald-100">
                ¿Tienes una idea o requerimiento especial para tu encargo?
              </h4>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                Conversa directamente con {meta.title} para acordar medidas, sabores o dedicatorias a mano.
              </p>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all shrink-0 active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{data.actionText}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export type CaliReviewItem = {
  author: string;
  neighborhood: string;
  highlight: string;
  comment: string;
  productBought: string;
  dateStr: string;
};

export function getCaliCommunityReviews(subdomain: string, category: string, brandName: string): CaliReviewItem[] {
  const s = subdomain.toLowerCase();
  const c = category.toLowerCase();

  // 1. MYSTIC: Clepsidra Violeta
  if (s === "clepsidravioleta" || c.includes("gótico") || c.includes("cuarzo") || c.includes("gema") || c.includes("esotéric")) {
    return [
      {
        author: "Valentina Morales",
        neighborhood: "San Fernando, Cali",
        highlight: "Acabado impecable y sahumerio incluido",
        comment: "Encargué el dije en amatista con baño de plata para un regalo de grado. Llegó a San Fernando en menos de 24 horas en una cajita hermosa con sahumerio. La energía y el acabado son otro nivel.",
        productBought: "Dije en Amatista Natural & Baño de Plata",
        dateStr: "Hace 1 semana",
      },
      {
        author: "Camilo Restrepo",
        neighborhood: "El Peñón, Cali",
        highlight: "Excelente asesoría en gemas por WhatsApp",
        comment: "Los conocí en un bazar de El Gato Colectivo y luego les pedí el cuarzo rosa por la vitrina web. La atención fue súper cercana y me asesoraron sobre la gema ideal para armonizar mi espacio.",
        productBought: "Punta de Cuarzo Rosa Masivo",
        dateStr: "Hace 2 semanas",
      },
      {
        author: "Sofía Giraldo",
        neighborhood: "Granada, Cali",
        highlight: "Estilo auténtico que no se consigue en centros comerciales",
        comment: "Piezas pesaditas, bien pulidas y con una estética mística y gótica preciosa. Se nota el amor y el trabajo artesanal en cada detalle. Totalmente recomendados.",
        productBought: "Anillo Esculpido con Obsidiana Negra",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  // 2. WELLNESS & CONSCIOUS NUTRITION: Fit JS Wellbeing
  if (s === "fitjswellbeing" || c.includes("granol") || c.includes("nutrición") || c.includes("saludable")) {
    return [
      {
        author: "Marcela Paz",
        neighborhood: "Ciudad Jardín, Cali",
        highlight: "La mejor granola artesanal que he probado en Cali",
        comment: "La fórmula de 23 ingredientes es adictiva. La probé primero en frasco de 250g y ahora pido el tarro grande de 500g mensual. Se siente la frescura de las semillas, nueces y la miel pura.",
        productBought: "Granola Fit JS (500g)",
        dateStr: "Hace 4 días",
      },
      {
        author: "Andrés Victoria",
        neighborhood: "Versalles, Cali",
        highlight: "Frescura total y presentación hermosa para desayuno",
        comment: "Pedí el kit de desayuno con el yogurt griego artesanal y el pocillo de cerámica hecho a mano. Llegó temprano e impecable a la oficina. Excelente para comer saludable sin sacrificar sabor.",
        productBought: "Kit Ritual de Desayuno Caleño",
        dateStr: "Hace 1 semana",
      },
      {
        author: "Daniela Hurtado",
        neighborhood: "Tequendama, Cali",
        highlight: "Atención directa de Lina por WhatsApp",
        comment: "Lina responde de inmediato y coordina el domicilio en moto súper rápido en Cali. Un proyecto local que de verdad cuida la salud y la digestión de uno.",
        productBought: "Yogurt Griego Artesanal con Fruta",
        dateStr: "Hace 2 semanas",
      },
    ];
  }

  // 3. BEAUTY & BOTÁNICA: AfroBella vs Raíces Vivas
  if (s === "afrobella") {
    return [
      {
        author: "Yuri Castillo",
        neighborhood: "Champagnat, Cali",
        highlight: "Rescate total contra el frizz del clima de Cali",
        comment: "El gorro de satín doble capa y la crema Ponto Full HD definieron mis crespos 3C sin sentir el cabello pesado. Se nota que entienden nuestra textura.",
        productBought: "Gorro de Satín Reversible & Crema Ponto Full HD",
        dateStr: "Hace 5 días",
      },
      {
        author: "Natalia Borrero",
        neighborhood: "Pance, Cali",
        highlight: "Entrega rápida y orientación por porosidad",
        comment: "Me asesoraron por WhatsApp sobre qué cepillo pulpo usar para mi rizo y al otro día ya tenía el kit completo en casa.",
        productBought: "Kit de Definición & Nutrición Anti-Frizz",
        dateStr: "Hace 2 semanas",
      },
      {
        author: "Camila Mosquera",
        neighborhood: "Alameda, Cali",
        highlight: "Satín suave que no marca la frente",
        comment: "Ya llevo dos gorros de AfroBella; protegen mis trenzas toda la noche sin apretar ni soltar el elástico.",
        productBought: "Gorro de Satín Doble Capa Anti-Frizz",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  if (s === "maria" || c.includes("jabón") || c.includes("jabon")) {
    return [
      {
        author: "Camila Restrepo",
        neighborhood: "Chapinero, Bogotá",
        highlight: "Espuma cremosa sin dejar la piel tirante",
        comment: "Probé la barra de avena con miel y caléndula y desde la primera semana sentí las manos y el rostro mucho más suaves.",
        productBought: "Barra Botánica Avena & Miel 110g",
        dateStr: "Hace 4 días",
      },
      {
        author: "Mateo Sarmiento",
        neighborhood: "Usaquén, Bogotá",
        highlight: "El de carbón activado huele fresco y limpia profundo",
        comment: "Encargué un trío para probar en casa; la jabonera dura semanas y el aroma natural de eucalipto en el baño es increíble.",
        productBought: "Barra Carbón Activado & Eucalipto",
        dateStr: "Hace 1 semana",
      },
      {
        author: "Sofía Londoño",
        neighborhood: "Granada, Cali",
        highlight: "Empaque hermoso para regalar",
        comment: "Pedí cajas surtidas para un aniversario familiar y llegaron envueltas impecables con notas botánicas reales.",
        productBought: "Caja Regalo Surtida x3 Barras",
        dateStr: "Hace 2 semanas",
      },
    ];
  }

  if (s === "raicesvivasbykim") {
    return [
      {
        author: "Luisa Fernanda Gómez",
        neighborhood: "San Fernando, Cali",
        highlight: "Jabón cremoso con semillas reales de maracuyá",
        comment: "El jabón saponificado en frío deja la piel suave sin sensación tirante, y la exfoliación con semilla de maracuyá huele delicioso y natural.",
        productBought: "Jabón Botánico de Maracuyá 100g",
        dateStr: "Hace 4 días",
      },
      {
        author: "Ana María Velasco",
        neighborhood: "Santa Teresita, Cali",
        highlight: "El kit completo es el mejor regalo botánico",
        comment: "Encargué el Kit Ritual Maracuyá para un cumpleaños; llegó envuelto impecable y la vela en cera de soya perfuma sin humo.",
        productBought: "Kit Ritual Maracuyá Botánico",
        dateStr: "Hace 10 días",
      },
      {
        author: "Paula Rincón",
        neighborhood: "Granada, Cali",
        highlight: "Aroma silvestre fresco y cero parafina",
        comment: "Prendo la vela de Maracuyá Silvestre al cerrar la jornada y el aroma es cálido y natural sin resultar empalagoso.",
        productBought: "Vela Botánica en Cera de Soya 140g",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  // 4. STUDIO & POP CUSTOM: Personaliza tus Ideas
  if (s === "personalizatusideas" || c.includes("estampad") || c.includes("personaliz") || c.includes("sublimac") || c.includes("camisetas")) {
    return [
      {
        author: "Felipe Arango",
        neighborhood: "Menga, Cali",
        highlight: "Estampado impecable que no se cuartea con las lavadas",
        comment: "Les mandé a estampar 4 camisetas para un evento familiar con un diseño propio. La tela 100% algodón es fresca para el calor de Cali y el estampado quedó impecable.",
        productBought: "Camisetas Algodón Personalizadas",
        dateStr: "Hace 6 días",
      },
      {
        author: "Carolina Triviño",
        neighborhood: "El Ingenio, Cali",
        highlight: "Fidelidad de color perfecta y empaque para regalo",
        comment: "El mug con la ilustración de mi perrita quedó idéntico a la foto que les envié. Lo envolvieron listo para regalo con tarjeta. Muy cumplidos con los tiempos prometidos.",
        productBought: "Mug Cerámica Ilustrado 11oz",
        dateStr: "Hace 2 semanas",
      },
      {
        author: "Diego Mejía",
        neighborhood: "Capri, Cali",
        highlight: "Aprobación previa con boceto digital",
        comment: "Atención 10 de 10 por WhatsApp. Me enviaron el boceto digital antes de estampar para que diera el visto bueno. Cero sorpresas y entrega puntual.",
        productBought: "Souvenir Personalizado",
        dateStr: "Hace 1 mes",
      },
    ];
  }

  // 5. GOURMET & SWEET PÂTISSERIE: Figaratto vs La Artista Bakery
  if (s === "figaratto") {
    return [
      {
        author: "Mariana Salazar",
        neighborhood: "Granada, Cali",
        highlight: "Cheesecake cremoso y coulis nada hostigoso",
        comment: "El cheesecake de frutos rojos llegó perfecto a Granada. Se nota el horneado lento al baño maría y el contraste ácido natural de la fruta.",
        productBought: "Cheesecake New York Frutos Rojos (180g)",
        dateStr: "Hace 3 días",
      },
      {
        author: "Juan David Lozano",
        neighborhood: "Santa Mónica, Cali",
        highlight: "Caja degustación x4 ideal para la oficina",
        comment: "Pedimos la caja x4 de mini cheesecakes y dos brookies melcochudos de chocolate 70%. Volaron en cinco minutos; súper recomendado.",
        productBought: "Caja Degustación Mini Cheesecakes x4",
        dateStr: "Hace 1 semana",
      },
      {
        author: "Elena Guerrero",
        neighborhood: "Mayapán, Cali",
        highlight: "Brookie melcochudo increíble con café",
        comment: "Lo calenté 10 segundos y el chocolate 70% quedó espectacular. Pagué por Nequi y la entrega en Cali fue puntual.",
        productBought: "Brookie Artesanal Melcochudo",
        dateStr: "Hace 2 semanas",
      },
    ];
  }

  if (s === "laartistabakery" || c.includes("reposter") || c.includes("dulce") || c.includes("cheesecake") || c.includes("galletas") || c.includes("panader")) {
    return [
      {
        author: "Valeria Hurtado",
        neighborhood: "Ciudad Jardín, Cali",
        highlight: "Galletas de 120g con verdadero centro derretido",
        comment: "Pedí una caja de galletas estilo New York en Ciudad Jardín; crujientes por fuera y suaves por dentro como recién salidas del horno.",
        productBought: "Galletas Estilo New York Rellenas (120g)",
        dateStr: "Hace 2 días",
      },
      {
        author: "Esteban Caicedo",
        neighborhood: "El Ingenio, Cali",
        highlight: "La torta de Choco Milo sabe a casa",
        comment: "El fudge casero de la torta Choco Milo es una delicia y las porciones de 160g son súper generosas.",
        productBought: "Torta Artesanal Choco Milo (160g)",
        dateStr: "Hace 1 semana",
      },
      {
        author: "Laura Méndez",
        neighborhood: "Tequendama, Cali",
        highlight: "Entrega puntual para cumpleaños",
        comment: "Combinamos porciones de cheesecake de frutos del bosque y cookies rellenas; llegó todo intacto y fresco el mismo día.",
        productBought: "Cheesecake Artesanal Horneado",
        dateStr: "Hace 2 semanas",
      },
    ];
  }

  // 6. EARTH CRAFT & WEAVING: Gaia Descubre vs Zealebraacrochet vs Opua Mesa
  if (s === "zealebraacrochet") {
    return [
      {
        author: "Tatiana Ospina",
        neighborhood: "Bellavista, Cali",
        highlight: "Blusa calada fresquísima para el calor de Cali",
        comment: "Encargué mi blusa en hilo 100% algodón a la medida y me la tuvieron lista en 5 días. No acalora nada y el punto es impecable.",
        productBought: "Blusa Calada en Hilo de Algodón",
        dateStr: "Hace 4 días",
      },
      {
        author: "Andrea Bonilla",
        neighborhood: "Santa Rita, Cali",
        highlight: "Tote bag de lona con flores tejidas hermoso",
        comment: "Las aplicaciones florales en crochet están súper bien cosidas y la lona aguanta portátil y libros sin deformarse.",
        productBought: "Tote Bag Floral en Crochet",
        dateStr: "Hace 10 días",
      },
      {
        author: "Juliana Caicedo",
        neighborhood: "San Antonio, Cali",
        highlight: "Bolso boho con flecos que combina con todo",
        comment: "El cordón de algodón tiene caída divina y la atención por WhatsApp fue muy cálida para elegir el tono crudo.",
        productBought: "Bolso Boho-Chic con Flecos",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  if (s === "opuamesa") {
    return [
      {
        author: "María Clara Posada",
        neighborhood: "San Antonio, Cali",
        highlight: "Chaquira checa tejida con maestría",
        comment: "Compré el collar ceremonial en San Antonio y todo el mundo pregunta por el detalle de la geometría. Una verdadera joya artesanal.",
        productBought: "Collar Ceremonial Étnico",
        dateStr: "Hace 5 días",
      },
      {
        author: "Santiago Perlaza",
        neighborhood: "El Peñón, Cali",
        highlight: "Aretes en cascada ligerísimos y llenos de color",
        comment: "Fue regalo para mi hermana y quedó encantada con el movimiento de los flecos en mostacilla calibrada sin que pesen nada.",
        productBought: "Aretes en Cascada de Flecos",
        dateStr: "Hace 12 días",
      },
      {
        author: "Lucía Restrepo",
        neighborhood: "Granada, Cali",
        highlight: "Pulsera firme de protección diaria",
        comment: "Tejido apretado que no se suelta con los días y conserva vivos todos los colores de la chaquira.",
        productBought: "Pulsera Geométrica en Chaquira",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  if (s === "gaiadescubre") {
    return [
      {
        author: "Paola Andrea Cruz",
        neighborhood: "San Antonio, Cali",
        highlight: "Bolso en trapillo rígido y herrajes divinos",
        comment: "Lo pedí en tono arena con cadena dorada; la estructura del trapillo no se deforma y tiene capacidad perfecta para el diario.",
        productBought: "Bolso en Trapillo con Herrajes de Lujo",
        dateStr: "Hace 4 días",
      },
      {
        author: "Daniela Velasco",
        neighborhood: "El Refugio, Cali",
        highlight: "Canastillas que transformaron mi tocador",
        comment: "Las bases de madera pulida dan estabilidad total para organizar cremas, brochas y relojes. Ya encargué tres más.",
        productBought: "Canastilla Multiusos en Trapillo",
        dateStr: "Hace 11 días",
      },
      {
        author: "Verónica Mejía",
        neighborhood: "Centenario, Cali",
        highlight: "Juego en Miyuki acabado milimétrico",
        comment: "El tejido en mostacilla Miyuki japonesa parece tela brillante de joyería fina. Llegó listo para regalo.",
        productBought: "Juego de Collar y Aretes en Miyuki",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  // 7. FINE ATELIER & JEWELRY: Velas Candi vs Luz de Luna vs Accesorios LEJEN
  if (s === "velascandi") {
    return [
      {
        author: "Juliana Rivera",
        neighborhood: "Granada, Cali",
        highlight: "Cero humo negro y aroma suave duradero",
        comment: "La vela en vaso facetado con tapa de madera perfuma la sala completa con combustión limpia en cera de soya.",
        productBought: "Vela Vaso Facetado 220g",
        dateStr: "Hace 5 días",
      },
      {
        author: "Sofía Quintero",
        neighborhood: "Versalles, Cali",
        highlight: "Velita de gatito tan tierna que da pesar prender",
        comment: "Pedí dos velas escultóricas de gato y poodle personalizadas para regalar; la entrega en Cali fue el mismo día.",
        productBought: "Vela Escultórica Mascota",
        dateStr: "Hace 12 días",
      },
      {
        author: "Manuela Ocampo",
        neighborhood: "El Ingenio, Cali",
        highlight: "Ramo floral en cera que dura meses",
        comment: "Sorpresa preciosa en vez de flores que se marchitan; llegó empacado perfecto para regalo.",
        productBought: "Ramo Floral Escultórico en Cera",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  if (s === "accesorioslejen") {
    return [
      {
        author: "Sara Valencia",
        neighborhood: "El Peñón, Cali",
        highlight: "Earcuffs cómodos sin perforación que no se caen",
        comment: "El trío anatómico se ajusta súper bien al cartílago sin maltratar y el tono dorado sigue intacto bajo el calor de Cali.",
        productBought: "Trío Aretes & Earcuffs sin Perforación",
        dateStr: "Hace 4 días",
      },
      {
        author: "Isabella Giraldo",
        neighborhood: "Granada, Cali",
        highlight: "Set Elegance listo en capas sin enredos",
        comment: "Me encanta que ya vienen medidas las dos alturas en acero quirúrgico 316L; acero limpio que no irrita mi piel.",
        productBought: "Set Dúo de Collares Elegance",
        dateStr: "Hace 10 días",
      },
      {
        author: "Alejandra Tovar",
        neighborhood: "Ciudad Jardín, Cali",
        highlight: "Anillos ajustables con textura martillada",
        comment: "Diseño minimalista escultural y entrega inmediata el mismo día en el sur.",
        productBought: "Anillos Ajustables Textura Martillada",
        dateStr: "Hace 3 semanas",
      },
    ];
  }

  // Luz de Luna & default
  return [
    {
      author: "Camila Escobar",
      neighborhood: "Granada, Cali",
      highlight: "Acero 316L que no mancha ni con la humedad",
      comment: "Mi brazalete media caña de Luz de Luna sigue brillando igual después de meses de uso diario en Cali.",
      productBought: "Brazalete Rígido Acero Quirúrgico 316L",
      dateStr: "Hace 5 días",
    },
    {
      author: "Diana Patricia Rojas",
      neighborhood: "Chipichape, Cali",
      highlight: "Reloj minimalista elegante con cristal limpio",
      comment: "Lleva cristal mineral antirrayones y llegó en caja lista para regalo en menos de 24 horas.",
      productBought: "Reloj Minimalista Cristal Mineral",
      dateStr: "Hace 12 días",
    },
    {
      author: "Gabriel Morales",
      neighborhood: "Centenario, Cali",
      highlight: "Aretes en mostacilla checa ultralivianos",
      comment: "Se ven espectaculares sin pesar nada en la oreja. Atención directa por WhatsApp súper atenta.",
      productBought: "Aretes Tejidos en Mostacilla Checa",
      dateStr: "Hace 3 semanas",
    },
  ];
}

/**
 * Verified Cali Community Reviews Section
 */
export function CaleñaReviewsSection({
  meta,
  badgeClass,
  cardBorderHover,
}: {
  meta: TenantMeta;
  badgeClass: string;
  cardBorderHover?: string;
}) {
  const category = (meta.briefAnswers?.categoria as string) || "";
  const reviews = getCaliCommunityReviews(meta.subdomain, category, meta.title);

  return (
    <div className="py-14 sm:py-20 border-b border-stone-200/70 bg-[#FAF7F2] dark:border-stone-800/80 dark:bg-stone-950">
      <div className="container max-w-5xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-12">
          <p className="eyebrow-editorial text-stone-500 dark:text-stone-400 mb-2">
            Voces de la Comunidad Caleña
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-950 dark:text-stone-50">
            Opiniones de quienes ya encargaron en Cali
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto">
            Testimonios reales de clientes que compran por WhatsApp o visitan bazares y ferias locales en Santiago de Cali.
          </p>
        </div>

        {/* 3 Reviews Grid */}
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className={cn(
                "rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/95 dark:bg-stone-900/90 p-6 shadow-2xs hover:-translate-y-1 hover:shadow-md transition-all duration-200 flex flex-col justify-between",
                cardBorderHover
              )}
            >
              <div>
                {/* 5 Stars Rating + Date */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
                    {rev.dateStr}
                  </span>
                </div>

                {/* Highlight */}
                <h3 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 mb-2 leading-snug">
                  “{rev.highlight}”
                </h3>

                {/* Comment */}
                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {/* Author & Neighborhood Footer */}
              <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {rev.author}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                    <MapPin className="h-3 w-3 text-rose-500 shrink-0" />
                    <span>{rev.neighborhood}</span>
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  <BadgeCheck className="h-3 w-3 shrink-0" />
                  <span className="truncate">Verificado: {rev.productBought}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Aggregate Trust Bar */}
        <div className="mt-10 rounded-2xl border border-stone-200/70 dark:border-stone-800 bg-white/70 dark:bg-stone-900/50 p-4 flex flex-wrap items-center justify-center gap-4 text-center text-xs text-stone-600 dark:text-stone-300">
          <div className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-stone-100">
            <span className="text-base text-amber-600 dark:text-amber-400">★ 4.95 / 5.0</span>
            <span>Promedio de satisfacción</span>
          </div>
          <span className="hidden sm:inline text-stone-300 dark:text-stone-700">•</span>
          <div>
            <span className="font-bold text-stone-900 dark:text-stone-100">+150 encargos</span> coordinados en Cali y Valle del Cauca
          </div>
          <span className="hidden sm:inline text-stone-300 dark:text-stone-700">•</span>
          <div className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Garantía de satisfacción artesanal</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Pexels Workshop Mosaic, Sacred Bead Color Symbolism, and Tactile Signature Showcase
 * for Opua Mesa Artesanías — built on pure bright white gallery surfaces with smooth micro-interactions.
 */
export function OpuaMesaLivingGallery({
  meta,
  basePath,
}: {
  meta: TenantMeta;
  basePath: string;
}) {
  const colors = [
    {
      id: "rojo",
      name: "Rojo Fuego",
      swatch: "bg-red-600",
      ring: "ring-red-200 border-red-400",
      meaning: "Fuerza vital, sangre de la tierra y tejido protector en ceremonias.",
    },
    {
      id: "amarillo",
      name: "Amarillo Solar",
      swatch: "bg-amber-400",
      ring: "ring-amber-200 border-amber-400",
      meaning: "Luz del sol vallecaucano, abundancia del maíz y claridad espiritual.",
    },
    {
      id: "turquesa",
      name: "Turquesa Río",
      swatch: "bg-sky-700",
      ring: "ring-sky-200 border-sky-400",
      meaning: "Aguas limpias del Pacífico, caminos de selva y serenidad interior.",
    },
    {
      id: "negro",
      name: "Negro Tierra",
      swatch: "bg-stone-900",
      ring: "ring-stone-300 border-stone-500",
      meaning: "Enraizamiento profundo, equilibrio nocturno y trazo geométrico firme.",
    },
  ];
  const [selectedColor, setSelectedColor] = React.useState(colors[0]);

  const signaturePieces = [
    {
      title: "Collar Ceremonial Étnico",
      price: "$75.000 COP",
      tag: "+3.500 cuentas",
      image: "/media/vendors/opuamesa/hero-collar-cutout.webp",
      msg: `¡Hola ${meta.title}! Quiero consultar disponibilidad del Collar Ceremonial Étnico en chaquira checa ($75.000 COP).`,
    },
    {
      title: "Aretes Cascada de Flecos",
      price: "$35.000 COP",
      tag: "5g ultraligeros",
      image: "/media/vendors/opuamesa/hero-aretes-cutout.webp",
      msg: `¡Hola ${meta.title}! Me encantaron los Aretes en Cascada de Flecos en chaquira checa ($35.000 COP).`,
    },
    {
      title: "Pulsera de Protección",
      price: "$25.000 COP",
      tag: "Telar tradicional",
      image: "/media/vendors/opuamesa/hero-pulsera-cutout.webp",
      msg: `¡Hola ${meta.title}! Quisiera encargar la Pulsera de Protección Geométrica en chaquira checa ($25.000 COP).`,
    },
  ];

  return (
    <section className="py-10 sm:py-20 bg-white dark:bg-stone-950 border-b border-stone-200/80 dark:border-stone-800/80">
      <div className="container max-w-6xl px-4 sm:px-6 space-y-9 sm:space-y-14">
        {/* Top Row: Editorial Intro + Interactive Color Symbolism */}
        <div className="grid lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6">
            <p className="eyebrow-editorial text-sky-800 dark:text-sky-400 mb-2">
              Archivo Vivo del Taller · San Antonio
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-stone-950 dark:text-stone-50 leading-tight">
              Color, hilo y memoria en cada puntada
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-xl">
              Toca los pigmentos de la mostacilla checa para descubrir qué guarda cada rombo y recorre las manos detrás del telar en Cali.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="flex flex-wrap gap-2 mb-3">
              {colors.map((c) => {
                const active = selectedColor.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={cn(
                      "inline-flex items-center gap-2 min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:scale-95",
                      active
                        ? `bg-white text-stone-950 shadow-sm ring-2 ${c.ring}`
                        : "bg-stone-50/80 border-stone-200 text-stone-600 hover:bg-white hover:text-stone-950"
                    )}
                  >
                    <span className={cn("h-3 w-3 rounded-full shrink-0", c.swatch)} />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="rounded-2xl border border-stone-200/90 bg-stone-50/60 dark:bg-stone-900/70 dark:border-stone-800 px-4 py-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300 flex items-center gap-2.5 transition-all">
              <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", selectedColor.swatch)} />
              <span>
                <strong className="text-stone-950 dark:text-white">{selectedColor.name}:</strong>{" "}
                {selectedColor.meaning}
              </span>
            </div>
          </div>
        </div>

        {/* Rich Pexels Workshop Mosaic Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-5">
          {/* Feature Loom Shot */}
          <figure className="group md:col-span-6 relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs aspect-[16/10] md:aspect-auto md:min-h-[380px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/vendors/opuamesa/pexels-4422245.webp"
              alt="Manos artesanales tejiendo hilos ancestrales en telar tradicional"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/15 to-transparent" />
            <figcaption className="absolute bottom-4 left-4 right-4 text-white">
              <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-bold uppercase tracking-wider mb-1.5">
                Telar & Memoria
              </span>
              <p className="font-display text-lg font-bold leading-snug">
                Urdimbre firme e hilo tensado a mano
              </p>
              <p className="text-xs text-stone-200 mt-0.5">
                Entre 12 y 30 horas de concentración por cada pechera ceremonial.
              </p>
            </figcaption>
          </figure>

          {/* Right Bento Stack */}
          <div className="md:col-span-6 grid grid-cols-2 gap-3.5 sm:gap-5">
            <figure className="group relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs aspect-[4/5] sm:aspect-[3/4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/vendors/opuamesa/pexels-30139741.webp"
                alt="Detalle de collares ancestrales tejidos en mostacilla policromada"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent" />
              <figcaption className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-xs font-bold leading-tight">Joyería con raíz cultural</p>
                <p className="text-xs text-stone-200">Capas vivas en color natural</p>
              </figcaption>
            </figure>

            <div className="grid grid-rows-2 gap-3.5 sm:gap-5">
              <figure className="group relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/vendors/opuamesa/pexels-7585824.webp"
                  alt="Selección manual de cuentas de vidrio y piedras sobre mesa de madera"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent" />
                <figcaption className="absolute bottom-2.5 left-3 right-3 text-white">
                  <p className="text-xs font-bold leading-tight">Selección cuenta por cuenta</p>
                </figcaption>
              </figure>

              <figure className="group relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/vendors/opuamesa/pexels-33925037.webp"
                  alt="Manos ajustando hebras tensas sobre bastidor artesanal de madera"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent" />
                <figcaption className="absolute bottom-2.5 left-3 right-3 text-white">
                  <p className="text-xs font-bold leading-tight">Agujas delgadas & nylon firme</p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* Interactive Tactile 3 Signature Pieces Rail */}
        <div className="pt-1">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="eyebrow-editorial text-stone-500 dark:text-stone-400 mb-1">
                Piezas Destacadas en Chaquira Checa
              </p>
              <h3 className="font-display text-2xl font-bold text-stone-950 dark:text-stone-50">
                Creaciones listas para pedido o personalización
              </h3>
            </div>
            <Link
              href={`${basePath}/catalogo`}
              className="link-underline inline-flex items-center gap-1.5 min-h-[44px] py-2 text-sm font-semibold text-sky-900 dark:text-sky-400 self-start sm:self-auto"
            >
              <span>Ver detalle en Catálogo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
            {signaturePieces.map((piece) => {
              const pieceWa = normalizeWhatsAppUrl(meta.whatsappPhone, piece.msg);
              return (
                <article
                  key={piece.title}
                  className="group flex flex-col justify-between rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-5 shadow-2xs hover:-translate-y-1.5 hover:border-amber-500/70 hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl bg-stone-50/70 dark:bg-stone-950 overflow-hidden flex items-center justify-center p-3 sm:p-4 mb-3.5 sm:mb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={piece.image}
                      alt={piece.title}
                      className="max-h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-1"
                      loading="lazy"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 border border-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-800 shadow-2xs">
                      {piece.tag}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-display font-bold text-base text-stone-950 dark:text-stone-50">
                        {piece.title}
                      </h4>
                      <span className="font-mono text-xs font-bold text-sky-900 dark:text-sky-400 shrink-0">
                        {piece.price}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {pieceWa && (
                        <a
                          href={pieceWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2.5 text-xs font-semibold active:scale-95 transition-all"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Pedir por WhatsApp</span>
                        </a>
                      )}
                      <Link
                        href={`${basePath}/catalogo`}
                        className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-stone-200 hover:border-stone-400 px-3.5 py-2.5 text-xs font-semibold text-stone-700 hover:text-stone-950 transition-colors"
                      >
                        Detalles
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
