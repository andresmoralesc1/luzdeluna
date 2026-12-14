"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BRAND_PRODUCTS,
  formatProductCOP,
  type LunarProduct,
} from "@/lib/brand-data";
import { whatsappLinkFor, type TenantMeta } from "./tenant-layout";
import type { ProductItem } from "./client-interactions";
import {
  LunarJewelOrbit,
  type LunarPhaseKey,
} from "./ui/lunar-jewel-orbit";
import {
  LunarMinimalHeader,
  LunarMinimalFooter,
} from "./lunar-layout";
import {
  CountUpMetric,
  LunarReveal,
  MagneticWrap,
  MoonPhaseGlyph,
  ProductAtelierModal,
  SculptedLunarVisual,
  SelectionBagDrawer,
  SelectionToast,
  SpotlightCard,
  type BagEntry,
} from "./lunar-micro-interactions";

interface LuzDeLunaBespokeHomeProps {
  meta: TenantMeta;
  products?: ProductItem[];
}

type CategoryFilter =
  | "Todas"
  | "Relojería"
  | "Aretes & Colgantes"
  | "Brazaletes";

const CATEGORIES: CategoryFilter[] = [
  "Todas",
  "Relojería",
  "Aretes & Colgantes",
  "Brazaletes",
];

type LunarPhaseDetail = {
  key: LunarPhaseKey;
  numeral: string;
  energy: string;
  mineral: string;
  finish: string;
  desc: string;
  productId: string;
};

const LUNAR_PHASES: LunarPhaseDetail[] = [
  {
    key: "Luna Nueva",
    numeral: "01",
    energy: "Intención y claridad",
    mineral: "Piedra luna blanca y cristal tornasol",
    finish: "Oro champagne 18k",
    desc: "Un lienzo limpio para iniciar ciclos con piezas etéreas que acompañan sin recargar.",
    productId: "luzdeluna-2",
  },
  {
    key: "Cuarto Creciente",
    numeral: "02",
    energy: "Impulso y estructura",
    mineral: "Acero 316L cepillado y acentos dorados",
    finish: "Plata quirúrgica 316L",
    desc: "Líneas arquitectónicas rígidas pensadas para resistir el ritmo diario y el clima cálido de Cali.",
    productId: "luzdeluna-3",
  },
  {
    key: "Luna Llena",
    numeral: "03",
    energy: "Plenitud y precisión",
    mineral: "Cristal mineral antirrayones y nácar",
    finish: "Acero pulido y cuero natural",
    desc: "Luminosidad serena y proporción exacta en una esfera limpia diseñada para trascender tendencias.",
    productId: "luzdeluna-1",
  },
  {
    key: "Luna Menguante",
    numeral: "04",
    energy: "Quietud y resguardo",
    mineral: "Ónix mate y mostacilla checa calibrada",
    finish: "Acero oscuro y baño oro",
    desc: "Tejidos de menos de cuatro gramos que cierran el día con absoluta comodidad sobre el lóbulo.",
    productId: "luzdeluna-6",
  },
];

const COMMISSION_PIECES = [
  "Aretes ultraligeros",
  "Brazalete acero 316L",
  "Reloj minimalista",
  "Set para regalo",
] as const;

const COMMISSION_FINISHES = [
  {
    label: "Oro Champagne 18k",
    swatch: "linear-gradient(135deg, #F6E6C2 0%, #D4B06E 55%, #8F6D34 100%)",
  },
  {
    label: "Plata Quirúrgica 316L",
    swatch: "linear-gradient(135deg, #FFFFFF 0%, #CFD6E4 55%, #737C8E 100%)",
  },
  {
    label: "Ónix Nocturno",
    swatch: "linear-gradient(135deg, #4B5164 0%, #1C202B 55%, #090B10 100%)",
  },
] as const;

const ATELIER_PILLARS = [
  {
    metric: "< 4 g",
    title: "Promesa de ultraligereza",
    body: "Nuestros tejidos en mostacilla checa calibrada pesan menos que una moneda. Siluetas largas y luminosas sin fatiga ni estiramiento en el lóbulo.",
    accent: "Mostacilla checa calibrada",
  },
  {
    metric: "316L",
    title: "Acero quirúrgico hipoalergénico",
    body: "Herrajes y brazaletes inalterables frente al agua y la humedad del trópico. Seguros para pieles sensibles y pensados para uso diario continuo.",
    accent: "Inalterable al agua y clima",
  },
  {
    metric: "24 h",
    title: "Taller directo en Cali",
    body: "Entregas el mismo día en Granada, Chipichape y todo Santiago de Cali, además de despachos asegurados a cualquier ciudad de Colombia.",
    accent: "Empaque lunar con dedicatoria",
  },
] as const;

function normalizeProducts(input?: ProductItem[]): LunarProduct[] {
  if (!input || input.length === 0) return BRAND_PRODUCTS;
  const mapped = input.map((item, idx) => {
    const matched =
      BRAND_PRODUCTS.find((bp) => bp.id === item.id) ||
      BRAND_PRODUCTS[idx % BRAND_PRODUCTS.length];
    return {
      ...matched,
      ...item,
      photos: item.photos?.length ? item.photos : matched.photos,
    };
  });
  return mapped;
}

export function LuzDeLunaBespokeHome({
  meta,
  products,
}: LuzDeLunaBespokeHomeProps) {
  const catalog = React.useMemo(() => normalizeProducts(products), [products]);

  const [activePhase, setActivePhase] =
    React.useState<LunarPhaseKey>("Cuarto Creciente");
  const [selectedCategory, setSelectedCategory] =
    React.useState<CategoryFilter>("Todas");
  const [modalProduct, setModalProduct] = React.useState<LunarProduct | null>(
    null
  );
  const [bagOpen, setBagOpen] = React.useState(false);
  const [bag, setBag] = React.useState<BagEntry[]>([]);
  const [justAddedId, setJustAddedId] = React.useState<string | null>(null);
  const [toastProduct, setToastProduct] = React.useState<LunarProduct | null>(
    null
  );
  const toastTimerRef = React.useRef<number | null>(null);

  // Bespoke commission state
  const [commissionPiece, setCommissionPiece] = React.useState<string>(
    COMMISSION_PIECES[0]
  );
  const [commissionFinish, setCommissionFinish] = React.useState<string>(
    COMMISSION_FINISHES[0].label
  );
  const [commissionNote, setCommissionNote] = React.useState<string>("");
  const [copiedCommission, setCopiedCommission] = React.useState(false);

  // Hydrate selection bag from localStorage
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("luzdeluna_selection_v2");
      if (!raw) return;
      const parsed = JSON.parse(raw) as Array<{
        id: string;
        finish: string;
        quantity: number;
      }>;
      if (Array.isArray(parsed)) {
        const hydrated: BagEntry[] = [];
        for (const row of parsed) {
          const prod = catalog.find((p) => p.id === row.id);
          if (prod && row.quantity > 0) {
            hydrated.push({
              product: prod,
              finish: row.finish || prod.finishes[0],
              quantity: Math.min(10, row.quantity),
            });
          }
        }
        setBag(hydrated);
      }
    } catch {
      // Ignore storage errors
    }
  }, [catalog]);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const persistBag = React.useCallback((next: BagEntry[]) => {
    try {
      const compact = next.map((e) => ({
        id: e.product.id,
        finish: e.finish,
        quantity: e.quantity,
      }));
      localStorage.setItem("luzdeluna_selection_v2", JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addToBag = React.useCallback(
    (product: LunarProduct, finish: string, quantity = 1) => {
      setBag((prev) => {
        const idx = prev.findIndex(
          (e) => e.product.id === product.id && e.finish === finish
        );
        let next: BagEntry[];
        if (idx >= 0) {
          next = prev.map((e, i) =>
            i === idx
              ? { ...e, quantity: Math.min(10, e.quantity + quantity) }
              : e
          );
        } else {
          next = [...prev, { product, finish, quantity }];
        }
        persistBag(next);
        return next;
      });
      setJustAddedId(product.id);
      setTimeout(
        () => setJustAddedId((curr) => (curr === product.id ? null : curr)),
        1200
      );

      // Show instant confirmation toast with 1-tap access to Selección
      setToastProduct(product);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToastProduct(null);
      }, 3800);
    },
    [persistBag]
  );

  const updateBagQty = React.useCallback(
    (index: number, delta: number) => {
      setBag((prev) => {
        const next = prev
          .map((e, i) =>
            i === index ? { ...e, quantity: e.quantity + delta } : e
          )
          .filter((e) => e.quantity > 0);
        persistBag(next);
        return next;
      });
    },
    [persistBag]
  );

  const removeBagItem = React.useCallback(
    (index: number) => {
      setBag((prev) => {
        const next = prev.filter((_, i) => i !== index);
        persistBag(next);
        return next;
      });
    },
    [persistBag]
  );

  const clearBag = React.useCallback(() => {
    setBag([]);
    persistBag([]);
  }, [persistBag]);

  const totalBagCount = React.useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const filteredProducts = React.useMemo(() => {
    if (selectedCategory === "Todas") return catalog;
    return catalog.filter((p) => p.shortCategory === selectedCategory);
  }, [catalog, selectedCategory]);

  const currentPhaseData = React.useMemo(
    () => LUNAR_PHASES.find((p) => p.key === activePhase) || LUNAR_PHASES[1],
    [activePhase]
  );

  const phaseMatchedProduct = React.useMemo(
    () =>
      catalog.find((p) => p.id === currentPhaseData.productId) || catalog[0],
    [catalog, currentPhaseData]
  );

  const handleSelectOrbitJewel = React.useCallback(
    (category: "Relojería" | "Aretes & Colgantes" | "Brazaletes") => {
      setSelectedCategory(category);
      const el = document.getElementById("coleccion");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    },
    []
  );

  // Keyboard arrow navigation for tablists (WCAG APG Tabs pattern)
  const handlePhaseKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActivePhase(LUNAR_PHASES[(idx + 1) % LUNAR_PHASES.length].key);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActivePhase(
        LUNAR_PHASES[(idx - 1 + LUNAR_PHASES.length) % LUNAR_PHASES.length].key
      );
    }
  };

  const handleCategoryKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedCategory(CATEGORIES[(idx + 1) % CATEGORIES.length]);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedCategory(
        CATEGORIES[(idx - 1 + CATEGORIES.length) % CATEGORIES.length]
      );
    }
  };

  const heroWaUrl = whatsappLinkFor(meta, {
    customMessage: `Hola Luz de Luna, vi tu nueva vitrina lunar y me gustaría recibir asesoría sobre piezas inspiradas en ${activePhase}.`,
  });

  const commissionMessage = React.useMemo(() => {
    const noteLine = commissionNote.trim()
      ? `\nDetalle personalizado: ${commissionNote.trim()}`
      : "";
    return `Hola Luz de Luna, quiero cotizar un encargo de taller:\n• Pieza: ${commissionPiece}\n• Acabado: ${commissionFinish}\n• Inspiración lunar: ${activePhase}${noteLine}\n\n¿Me confirmas tiempos de entrega en Cali o envío nacional?`;
  }, [commissionPiece, commissionFinish, activePhase, commissionNote]);

  const commissionWaUrl = whatsappLinkFor(meta, {
    customMessage: commissionMessage,
  });

  const handleCopyCommission = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(commissionMessage).catch(() => {});
      setCopiedCommission(true);
      setTimeout(() => setCopiedCommission(false), 1800);
    }
  };

  const singleFilteredProduct =
    filteredProducts.length === 1 ? filteredProducts[0] : null;

  return (
    <div className="min-h-screen bg-[#07080B] text-[#F8F5EE] flex flex-col">
      <LunarMinimalHeader
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main id="main" className="flex-1">
        {/* 1. HERO — MINIMALIST 3D MOON & ORBITING PHOTOREALISTIC JEWELS */}
        <div id="inicio">
          <LunarJewelOrbit
            phase={activePhase}
            height="min(100svh, 880px)"
            className="min-h-[760px] sm:min-h-[700px]"
            onSelectJewel={handleSelectOrbitJewel}
          >
            <div className="container flex h-full max-w-6xl flex-col justify-between pb-8 pt-24 sm:pb-12 sm:pt-28">
              {/* Top spacer for clean mobile & desktop asymmetric balance */}
              <div className="h-36 sm:h-40 lg:h-0" aria-hidden="true" />

              {/* Editorial Hero Copy — Left Aligned, Unobstructed Moon on Right/Top */}
              <div data-interactive-ui className="mt-auto max-w-xl lg:my-auto">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[13px] tracking-[0.05em] text-[#DFC086]"
                >
                  Santiago de Cali
                  <span className="mx-2 text-white/30" aria-hidden="true">
                    ·
                  </span>
                  Acero 316L y Mostacilla Checa
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.44, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-3.5 font-display font-normal leading-[1.04] tracking-[-0.015em] text-[#F8F5EE]"
                  style={{
                    fontSize: "clamp(2.35rem, 4.8vw, 4.35rem)",
                    textWrap: "balance",
                  }}
                >
                  Joyería lunar diseñada para{" "}
                  <em className="italic text-[#E9D1A3]">orbitar</em> contigo.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 max-w-md text-sm leading-relaxed text-[#CFD2DE] sm:mt-5 sm:text-[15px]"
                >
                  Brazaletes en acero quirúrgico 316L, relojería con cristal
                  mineral y piezas ultraligeras de menos de cuatro gramos que se
                  sienten como aire.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-7 flex flex-wrap items-center gap-5 sm:mt-8"
                >
                  <MagneticWrap strength={0.22} maxOffset={6}>
                    <a
                      href="#coleccion"
                      className="btn-lunar-gold group inline-flex min-h-[46px] items-center gap-2.5 rounded-full px-7 py-2.5 text-[13px] font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080B]"
                    >
                      <span>Explorar colección</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </a>
                  </MagneticWrap>

                  {heroWaUrl && (
                    <a
                      href={heroWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lunar-link group inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-[#F8F5EE]/90 transition-colors hover:text-[#DFC086] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                    >
                      <span>Asesoría por WhatsApp</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                </motion.div>
              </div>

              {/* Bottom Controls Row: Single-Row Swipeable on Mobile, Balanced on Desktop */}
              <div
                data-interactive-ui
                className="mt-6 flex flex-col justify-between gap-3 border-t border-white/[0.08] pt-4 sm:mt-8 sm:pt-5 lg:flex-row lg:items-center"
              >
                <div
                  role="tablist"
                  aria-label="Cambiar fase lunar en el visor 3D"
                  className="-mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
                >
                  {LUNAR_PHASES.map((item, idx) => {
                    const active = activePhase === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActivePhase(item.key)}
                        onKeyDown={(e) => handlePhaseKeyDown(e, idx)}
                        className={cn(
                          "relative inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors duration-200 active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                          active
                            ? "border-[#DFC086]/65 text-[#F8F5EE]"
                            : "border-white/[0.11] bg-[#0B0E16]/88 text-[#B2B6C6] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-white/24 hover:bg-[#121624] hover:text-[#F8F5EE]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-phase-glow"
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full bg-gradient-to-b from-[#171C2B] to-[#0E111B] shadow-[inset_0_1px_0_rgba(255,244,216,0.24),0_10px_28px_-8px_rgba(200,164,100,0.42)]"
                          />
                        )}
                        <motion.span
                          animate={active ? { scale: [0.85, 1.08, 1] } : { scale: 1 }}
                          transition={{ duration: 0.28 }}
                          className="relative z-10 inline-flex"
                        >
                          <MoonPhaseGlyph
                            phase={item.key}
                            size={14}
                            active={active}
                          />
                        </motion.span>
                        <span className="relative z-10">{item.key}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[#A7ACBE]">
                  <span className="lg:hidden">
                    Desliza sobre la luna o toca una joya para explorar
                  </span>
                  <span className="hidden lg:inline">
                    Arrastra para inclinar la órbita · Toca una joya para explorar
                  </span>
                </p>
              </div>
            </div>
          </LunarJewelOrbit>
        </div>

        {/* 2. FEATURED COLLECTION GALLERY */}
        <section
          id="coleccion"
          className="relative overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-[#07080B] via-[#090B12] to-[#07080B] py-24 sm:py-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(212,178,118,0.09) 0%, rgba(140,165,215,0.04) 45%, transparent 72%)",
            }}
          />

          <div className="container relative max-w-6xl">
            <div className="flex flex-col justify-between gap-7 border-b border-white/[0.08] pb-9 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.08em] text-[#DFC086]">
                  01 · COLECCIÓN CURADA
                </p>
                <h2
                  className="mt-2.5 font-display text-3xl font-normal tracking-tight text-[#F8F5EE] sm:text-5xl"
                  style={{ textWrap: "balance" }}
                >
                  Piezas esenciales de la órbita
                </h2>
              </div>

              {/* Sculpted Recessed Obsidian Capsule Filter Bar */}
              <div
                role="tablist"
                aria-label="Filtrar colección por categoría"
                className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/[0.1] bg-[#0B0E17] p-1.5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.05)]"
              >
                {CATEGORIES.map((cat, idx) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      id={`cat-tab-${cat}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="coleccion-panel"
                      onClick={() => setSelectedCategory(cat)}
                      onKeyDown={(e) => handleCategoryKeyDown(e, idx)}
                      className={cn(
                        "relative min-h-[38px] rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                        active
                          ? "text-[#090A0E]"
                          : "text-[#B2B6C6] hover:text-[#F8F5EE]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="collection-tab-bg"
                          transition={{
                            duration: 0.26,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-b from-[#EED7A8] via-[#D9B777] to-[#BA924C] shadow-[inset_0_1px_0_rgba(255,250,235,0.55),0_8px_22px_-4px_rgba(200,164,100,0.52)]"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panel: Flagship Editorial Spotlight when 1 item matches, or 3-Column Gallery Grid */}
            <div
              id="coleccion-panel"
              role="tabpanel"
              aria-labelledby={`cat-tab-${selectedCategory}`}
              className="mt-12"
            >
              {singleFilteredProduct ? (
                <motion.div
                  key={singleFilteredProduct.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SpotlightCard
                    onClick={() => setModalProduct(singleFilteredProduct)}
                    ariaLabel={`Ver detalle de ${singleFilteredProduct.title}`}
                    tilt={false}
                    className="group grid cursor-pointer overflow-hidden md:grid-cols-12"
                  >
                    <div className="p-4 sm:p-5 md:col-span-5">
                      <div className="lunar-photo-sheen relative aspect-square h-full overflow-hidden rounded-[20px] bg-[#0B0E15] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={singleFilteredProduct.photos[0]?.url}
                          alt={singleFilteredProduct.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover:ring-[#DFC086]/35"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col justify-between p-6 sm:p-9 md:col-span-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#B2B6C6]">
                          <span className="font-medium text-[#DFC086]">
                            {singleFilteredProduct.shortCategory}
                          </span>
                          <span aria-hidden="true" className="text-white/25">
                            ·
                          </span>
                          <span>{singleFilteredProduct.spec}</span>
                        </div>

                        <h3 className="mt-3 font-display text-3xl font-normal text-[#F8F5EE] sm:text-4xl">
                          {singleFilteredProduct.title}
                        </h3>

                        <p className="mt-3 font-mono text-2xl text-lunar-metal tabular-nums">
                          {formatProductCOP(singleFilteredProduct.priceCents)}{" "}
                          <span className="font-sans text-xs text-[#A7ACBE]">
                            COP
                          </span>
                        </p>

                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#CFD2DE]">
                          {singleFilteredProduct.description}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2 text-xs text-[#B8BCCB]">
                          {singleFilteredProduct.finishes.map((fin) => (
                            <span
                              key={fin}
                              className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1"
                            >
                              {fin}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                        <div className="flex flex-wrap items-center gap-3">
                          <MagneticWrap strength={0.18} maxOffset={5}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToBag(
                                  singleFilteredProduct,
                                  singleFilteredProduct.finishes[0],
                                  1
                                );
                              }}
                              className="btn-lunar-gold inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0"
                            >
                              {justAddedId === singleFilteredProduct.id ? (
                                <motion.span
                                  key="added-single"
                                  initial={{ scale: 0.75, opacity: 0.5 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="inline-flex items-center gap-2"
                                >
                                  <Check className="h-4 w-4" />
                                  <span>Agregado a tu selección</span>
                                </motion.span>
                              ) : (
                                <>
                                  <Plus className="h-4 w-4" />
                                  <span>Agregar a tu selección</span>
                                </>
                              )}
                            </button>
                          </MagneticWrap>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalProduct(singleFilteredProduct);
                            }}
                            className="btn-lunar-obsidian inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-[13px] font-medium text-[#F8F5EE] whitespace-nowrap shrink-0"
                          >
                            Elegir acabado
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory("Todas");
                          }}
                          className="lunar-link min-h-[40px] py-2 text-[13px] font-medium text-[#DFC086] whitespace-nowrap"
                        >
                          Ver las {catalog.length} piezas
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ) : (
                <motion.div
                  layout
                  className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredProducts.map((product, idx) => {
                      const isJustAdded = justAddedId === product.id;
                      return (
                        <motion.div
                          key={product.id}
                          layout
                          initial={{ opacity: 0, y: 16, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{
                            duration: 0.34,
                            delay: Math.min(idx * 0.04, 0.2),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <SpotlightCard
                            onClick={() => setModalProduct(product)}
                            ariaLabel={`Ver detalle de ${product.title}`}
                            className={cn(
                              "group flex h-full cursor-pointer flex-col justify-between overflow-hidden",
                              isJustAdded &&
                                "ring-1 ring-[#DFC086]/65 shadow-[0_0_36px_-6px_rgba(223,192,134,0.38)]"
                            )}
                          >
                            <div>
                              {/* Nested Sculpted Photo Stage with diagonal luster sheen */}
                              <div className="p-3 pb-0">
                                <div className="lunar-photo-sheen relative aspect-square overflow-hidden rounded-[18px] bg-[#06080D] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={product.photos[0]?.url}
                                    alt={product.title}
                                    referrerPolicy="no-referrer"
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                                  />
                                  <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover:ring-[#DFC086]/35"
                                  />
                                  <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#080A10]/85 via-[#080A10]/25 to-transparent"
                                  />
                                  <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0D15]/92 px-3 py-1 text-xs font-medium text-[#F8F5EE] opacity-0 translate-y-1.5 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.9)] transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                    <span>Explorar</span>
                                    <ArrowUpRight className="h-3 w-3 text-[#DFC086] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                  </span>
                                </div>
                              </div>

                              {/* Clean Editorial Typography */}
                              <div className="px-6 pt-5 pb-4">
                                <div className="flex items-center gap-2 text-xs text-[#A7ACBE]">
                                  <span className="text-[#DFC086]">
                                    {product.shortCategory}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="text-white/25"
                                  >
                                    ·
                                  </span>
                                  <span>{product.spec}</span>
                                </div>

                                <div className="mt-2.5 flex items-baseline justify-between gap-4">
                                  <h3 className="font-display text-xl font-medium leading-snug text-[#F8F5EE] transition-colors duration-200 group-hover:text-[#F0DBAF]">
                                    {product.title}
                                  </h3>
                                  <span className="font-mono text-sm font-medium text-[#DFC086] tabular-nums shrink-0">
                                    {formatProductCOP(product.priceCents)}
                                  </span>
                                </div>

                                <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-[#B2B6C6]">
                                  {product.description}
                                </p>
                              </div>
                            </div>

                            {/* Tactile Footer Actions */}
                            <div className="mx-6 mb-5 mt-1 flex items-center justify-between border-t border-white/[0.08] pt-4">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setModalProduct(product);
                                }}
                                className="lunar-link min-h-[40px] py-2 text-[13px] font-medium text-[#CFD2DE] transition-colors hover:text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                              >
                                Ver detalle
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToBag(product, product.finishes[0], 1);
                                }}
                                className={cn(
                                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-200 active:scale-[0.95] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                                  isJustAdded
                                    ? "btn-lunar-gold font-semibold"
                                    : "btn-lunar-obsidian text-[#F8F5EE]"
                                )}
                              >
                                {isJustAdded ? (
                                  <motion.span
                                    key="card-check"
                                    initial={{ scale: 0.6, rotate: -20 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{
                                      type: "spring",
                                      stiffness: 500,
                                      damping: 22,
                                    }}
                                    className="inline-flex items-center gap-1.5"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Agregado</span>
                                  </motion.span>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5 text-[#DFC086] transition-transform duration-200 group-hover:rotate-90" />
                                    <span>Agregar</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </SpotlightCard>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE LUNAR PHASES OBSERVATORY */}
        <section
          id="fases"
          className="relative overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-[#080A10] via-[#0B0E17] to-[#080A10] py-24 sm:py-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-28 h-[28rem] w-[28rem] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(220,190,132,0.11) 0%, rgba(126,154,210,0.05) 48%, transparent 72%)",
            }}
          />

          <div className="container relative max-w-6xl">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Tactile Sculpted Phase Selector Cards */}
              <div className="lg:col-span-6">
                <p className="font-mono text-xs tracking-[0.08em] text-[#DFC086]">
                  02 · OBSERVATORIO DEL CICLO
                </p>
                <h2
                  className="mt-2.5 font-display text-3xl font-normal tracking-tight text-[#F8F5EE] sm:text-5xl"
                  style={{ textWrap: "balance" }}
                >
                  Cada fase transforma la luz y el metal
                </h2>
                <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-[#B2B6C6]">
                  Selecciona una fase para ajustar la iluminación de la luna en
                  portada, previsualizar su ciclo aquí y descubrir el acabado
                  sugerido de taller.
                </p>

                <div
                  role="tablist"
                  aria-label="Seleccionar fase lunar en el observatorio"
                  className="mt-8 space-y-3"
                >
                  {LUNAR_PHASES.map((item, idx) => {
                    const active = item.key === activePhase;
                    return (
                      <button
                        key={item.key}
                        id={`phase-tab-${item.numeral}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls="phase-observatory-panel"
                        onClick={() => setActivePhase(item.key)}
                        onKeyDown={(e) => handlePhaseKeyDown(e, idx)}
                        className={cn(
                          "group relative flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                          active
                            ? "border-[#DFC086]/55 text-[#F8F5EE]"
                            : "border-white/[0.08] bg-white/[0.02] text-[#B2B6C6] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-white/[0.04] hover:text-[#F8F5EE]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="observatory-active-row"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-[15px] bg-gradient-to-br from-[#171C2B] via-[#111522] to-[#0B0E17] shadow-[inset_0_1px_0_rgba(255,244,216,0.22),0_18px_40px_-14px_rgba(0,0,0,0.88),0_0_28px_-10px_rgba(200,164,100,0.35)]"
                          />
                        )}

                        <div className="relative z-10 flex items-center gap-4 min-w-0">
                          <span
                            className={cn(
                              "font-mono text-xs tabular-nums transition-colors",
                              active ? "text-[#DFC086]" : "text-[#9CA0B2]"
                            )}
                          >
                            {item.numeral}
                          </span>

                          <div
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                              active
                                ? "border-[#DFC086]/45 bg-[#DFC086]/12 shadow-[0_0_18px_-4px_rgba(223,192,134,0.45)]"
                                : "border-white/[0.09] bg-[#0B0E16] group-hover:border-white/22"
                            )}
                          >
                            <MoonPhaseGlyph
                              phase={item.key}
                              size={18}
                              active={active}
                              className="group-hover:scale-110"
                            />
                          </div>

                          <div className="min-w-0">
                            <span className="block font-display text-xl font-medium">
                              {item.key}
                            </span>
                            <span className="block text-[13px] text-[#A7ACBE] truncate">
                              {item.energy}
                            </span>
                          </div>
                        </div>

                        <div
                          className={cn(
                            "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                            active
                              ? "border-[#DFC086]/45 bg-[#DFC086]/12 text-[#DFC086]"
                              : "border-transparent text-white/35 group-hover:border-white/12 group-hover:text-white/80"
                          )}
                        >
                          <ArrowRight
                            className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              active
                                ? "translate-x-0"
                                : "-translate-x-0.5 group-hover:translate-x-0.5"
                            )}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Flagship Sculpted Lunar Observatory Card */}
              <div
                id="phase-observatory-panel"
                role="tabpanel"
                aria-labelledby={`phase-tab-${currentPhaseData.numeral}`}
                className="lg:col-span-6"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPhaseData.key}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="obsidian-surface overflow-hidden rounded-[28px] p-5 sm:p-7"
                  >
                    <SculptedLunarVisual phase={currentPhaseData.key} />

                    <div className="mt-6 flex items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
                      <div>
                        <span className="font-mono text-xs tracking-[0.06em] text-[#DFC086]">
                          FASE {currentPhaseData.numeral} ·{" "}
                          {currentPhaseData.energy.toUpperCase()}
                        </span>
                        <h3 className="mt-1.5 font-display text-3xl font-normal text-[#F8F5EE]">
                          {currentPhaseData.key}
                        </h3>
                      </div>
                      <MoonPhaseGlyph
                        phase={currentPhaseData.key}
                        size={28}
                        active
                      />
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-[#CFD2DE]">
                      {currentPhaseData.desc}
                    </p>

                    <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/[0.08] bg-[#07090F]/90 p-4 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6)]">
                        <dt className="text-xs font-medium text-[#A7ACBE]">
                          Mineral y tejido
                        </dt>
                        <dd className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#F8F5EE]">
                          {currentPhaseData.mineral}
                        </dd>
                      </div>
                      <div className="rounded-2xl border border-white/[0.08] bg-[#07090F]/90 p-4 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6)]">
                        <dt className="text-xs font-medium text-[#A7ACBE]">
                          Acabado sugerido
                        </dt>
                        <dd className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#F8F5EE]">
                          {currentPhaseData.finish}
                        </dd>
                      </div>
                    </dl>

                    {phaseMatchedProduct && (
                      <div className="group/rec mt-5 flex items-center justify-between gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-[#DFC086]/35 hover:bg-white/[0.045]">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#07080B] ring-1 ring-white/12 shadow-[0_8px_18px_-6px_rgba(0,0,0,0.85)]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={phaseMatchedProduct.photos[0]?.url}
                              alt={phaseMatchedProduct.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/rec:scale-110"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-xs text-[#A7ACBE]">
                              Pieza recomendada
                            </span>
                            <p className="truncate font-display text-lg text-[#F8F5EE] transition-colors group-hover/rec:text-[#F0DBAF]">
                              {phaseMatchedProduct.title}
                            </p>
                            <span className="font-mono text-[13px] font-medium text-[#DFC086] tabular-nums">
                              {formatProductCOP(phaseMatchedProduct.priceCents)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setModalProduct(phaseMatchedProduct)}
                          className="btn-lunar-obsidian min-h-[40px] shrink-0 rounded-full px-4 py-2 text-[13px] font-medium text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                        >
                          Ver pieza
                        </button>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* 4. DEDICATED ATELIER CRAFTSMANSHIP SECTION (Clean Scroll-Spy Target) */}
        <section
          id="atelier"
          className="relative overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-[#07080B] via-[#0A0D15] to-[#07080B] py-24 sm:py-28"
        >
          <div className="container relative max-w-6xl">
            <div className="flex flex-col justify-between gap-4 pb-12 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.08em] text-[#DFC086]">
                  03 · OFICIO DE TALLER
                </p>
                <h2
                  className="mt-2.5 font-display text-3xl font-normal tracking-tight text-[#F8F5EE] sm:text-5xl"
                  style={{ textWrap: "balance" }}
                >
                  Precisión pensada para el uso diario
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#B2B6C6]">
                Cada pieza combina materiales hipoalergénicos resistentes al
                trópico con la ligereza artesanal de la mostacilla checa.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {ATELIER_PILLARS.map((pillar, idx) => (
                <LunarReveal key={pillar.metric} delay={idx * 0.08}>
                  <SpotlightCard className="relative flex h-full flex-col justify-between overflow-hidden p-7 sm:p-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 right-0 h-32 w-32 rounded-full blur-2xl"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(223,192,134,0.16) 0%, transparent 72%)",
                      }}
                    />

                    <div>
                      <p className="font-mono text-4xl font-medium tracking-tight text-lunar-metal tabular-nums">
                        <CountUpMetric value={pillar.metric} />
                      </p>
                      <motion.div
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.1 + 0.15,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="mt-4 h-px w-14 origin-left bg-gradient-to-r from-[#DFC086]/80 to-transparent"
                      />
                      <h3 className="mt-4 font-display text-2xl font-medium text-[#F8F5EE]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-[#B2B6C6]">
                        {pillar.body}
                      </p>
                    </div>

                    <p className="mt-6 border-t border-white/[0.08] pt-4 text-xs font-medium tracking-[0.03em] text-[#DFC086]">
                      {pillar.accent}
                    </p>
                  </SpotlightCard>
                </LunarReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. BESPOKE ATELIER COMMISSION STUDIO */}
        <section
          id="encargos"
          className="relative overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-[#07080B] via-[#090C13] to-[#07080B] py-24 sm:py-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-[12%] h-80 w-80 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(214,176,108,0.09) 0%, transparent 70%)",
            }}
          />

          <div className="container relative max-w-6xl">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-stretch">
              {/* Left Editorial Invitation + Workshop Card */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div>
                  <p className="font-mono text-xs tracking-[0.08em] text-[#DFC086]">
                    04 · ENCARGOS A MEDIDA
                  </p>
                  <h2
                    className="mt-2.5 font-display text-3xl font-normal tracking-tight text-[#F8F5EE] sm:text-5xl"
                    style={{ textWrap: "balance" }}
                  >
                    Diseña tu pieza o regalo en taller
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#B2B6C6]">
                    Personalizamos paletas de mostacilla checa, medidas de
                    brazalete y empaques lunares con dedicatoria. Configura tu
                    idea aquí y envíala en un clic por WhatsApp.
                  </p>
                </div>

                {/* Sculpted Workshop Promise Card */}
                <div className="obsidian-surface rounded-[24px] p-6 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DFC086]/35 bg-[#DFC086]/10 text-[#DFC086]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#F8F5EE]">
                        Atención directa · Santiago de Cali
                      </p>
                      <p className="text-[13px] text-[#A7ACBE]">
                        Granada, Chipichape y envíos asegurados a toda Colombia
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4 text-[13px]">
                    <div>
                      <span className="block text-xs text-[#A7ACBE]">
                        Entrega local
                      </span>
                      <span className="mt-0.5 block font-medium text-[#F8F5EE]">
                        Mismo día en Cali
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-[#A7ACBE]">
                        Medios de pago
                      </span>
                      <span className="mt-0.5 block font-medium text-[#F8F5EE]">
                        Nequi · Daviplata · Bancolombia
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Interactive Sculpted Commission Studio */}
              <div className="obsidian-surface rounded-[28px] p-6 sm:p-9 lg:col-span-7">
                <div className="space-y-7">
                  {/* Step 1: Piece Type */}
                  <div>
                    <span className="block text-[13px] font-medium text-[#C5C8D6]">
                      1. Tipo de creación
                    </span>
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      {COMMISSION_PIECES.map((piece) => {
                        const active = commissionPiece === piece;
                        return (
                          <button
                            key={piece}
                            type="button"
                            onClick={() => setCommissionPiece(piece)}
                            className={cn(
                              "relative flex min-h-[46px] items-center justify-between rounded-2xl border px-4 py-2.5 text-left text-[13px] font-medium transition-colors duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                              active
                                ? "border-[#DFC086]/65 text-[#F8F5EE]"
                                : "border-white/[0.09] bg-white/[0.02] text-[#B2B6C6] hover:border-white/22 hover:bg-white/[0.045] hover:text-[#F8F5EE]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="commission-piece-bg"
                                transition={{
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="pointer-events-none absolute inset-0 rounded-[15px] bg-gradient-to-b from-[#1B2030] to-[#121622] shadow-[inset_0_1px_0_rgba(255,244,216,0.22),0_10px_24px_-10px_rgba(200,164,100,0.45)]"
                              />
                            )}
                            <span className="relative z-10">{piece}</span>
                            {active && (
                              <motion.span
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 520, damping: 24 }}
                                className="relative z-10"
                              >
                                <Check className="h-3.5 w-3.5 shrink-0 text-[#DFC086]" />
                              </motion.span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Metal & Finish */}
                  <div>
                    <span className="block text-[13px] font-medium text-[#C5C8D6]">
                      2. Metal y acabado
                    </span>
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {COMMISSION_FINISHES.map((fin) => {
                        const active = commissionFinish === fin.label;
                        return (
                          <button
                            key={fin.label}
                            type="button"
                            onClick={() => setCommissionFinish(fin.label)}
                            className={cn(
                              "group relative inline-flex min-h-[42px] items-center gap-2.5 rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors duration-200 active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                              active
                                ? "border-[#DFC086]/65 text-[#F8F5EE]"
                                : "border-white/[0.1] bg-white/[0.02] text-[#B2B6C6] hover:border-white/22 hover:bg-white/[0.05] hover:text-[#F8F5EE]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="commission-finish-bg"
                                transition={{
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-[#1B2030] to-[#121622] shadow-[inset_0_1px_0_rgba(255,244,216,0.22),0_10px_22px_-10px_rgba(200,164,100,0.45)]"
                              />
                            )}
                            <span
                              aria-hidden="true"
                              className="relative z-10 h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/25 transition-transform duration-200 group-hover:scale-115"
                              style={{ background: fin.swatch }}
                            />
                            <span className="relative z-10">{fin.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Lunar Phase Inspiration (Synced directly with the 3D Moon & Observatory) */}
                  <div>
                    <span className="block text-[13px] font-medium text-[#C5C8D6]">
                      3. Inspiración lunar
                    </span>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {LUNAR_PHASES.map((item) => {
                        const active = activePhase === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => setActivePhase(item.key)}
                            className={cn(
                              "relative inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                              active
                                ? "border-[#DFC086]/65 text-[#F8F5EE]"
                                : "border-white/[0.09] bg-white/[0.02] text-[#B2B6C6] hover:border-white/22 hover:bg-white/[0.05] hover:text-[#F8F5EE]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="commission-phase-bg"
                                transition={{
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-[#1B2030] to-[#121622] shadow-[inset_0_1px_0_rgba(255,244,216,0.22),0_8px_20px_-8px_rgba(200,164,100,0.42)]"
                              />
                            )}
                            <span className="relative z-10 inline-flex">
                              <MoonPhaseGlyph
                                phase={item.key}
                                size={13}
                                active={active}
                              />
                            </span>
                            <span className="relative z-10">{item.key}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 4: Custom Note */}
                  <div>
                    <label
                      htmlFor="commission-note"
                      className="block text-[13px] font-medium text-[#C5C8D6]"
                    >
                      4. Colores, medida o dedicatoria (opcional)
                    </label>
                    <textarea
                      id="commission-note"
                      rows={3}
                      value={commissionNote}
                      onChange={(e) => setCommissionNote(e.target.value)}
                      placeholder="Ej. Aretes largos en tonos plata y azul noche para un regalo el viernes en Cali..."
                      className="mt-2.5 w-full resize-none rounded-2xl border border-white/[0.12] bg-[#06080D] px-4 py-3 text-[13px] leading-relaxed text-[#F8F5EE] shadow-[inset_0_2px_12px_rgba(0,0,0,0.7)] placeholder:text-[#8E93A6] transition-colors focus:border-[#DFC086]/65 focus:outline-none"
                    />
                  </div>

                  {/* Live Atelier Order Summary Preview with subtle update highlight */}
                  <motion.div
                    key={`${commissionPiece}-${commissionFinish}-${activePhase}`}
                    initial={{ borderColor: "rgba(223, 192, 134, 0.45)" }}
                    animate={{ borderColor: "rgba(255, 255, 255, 0.08)" }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="rounded-2xl border bg-[#06080D]/90 px-4 py-3.5 shadow-[inset_0_2px_12px_rgba(0,0,0,0.65)]"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[#DFC086]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Vista previa de tu solicitud</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#CFD2DE]">
                      {commissionPiece} en{" "}
                      <span className="font-medium text-[#F8F5EE]">
                        {commissionFinish}
                      </span>{" "}
                      · inspiración{" "}
                      <span className="font-medium text-[#DFC086]">
                        {activePhase}
                      </span>
                      {commissionNote.trim()
                        ? ` — “${commissionNote.trim()}”`
                        : "."}
                    </p>
                  </motion.div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    {commissionWaUrl && (
                      <MagneticWrap strength={0.2} maxOffset={6}>
                        <a
                          href={commissionWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-lunar-gold inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-7 py-2.5 text-[13px] font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Enviar encargo por WhatsApp</span>
                        </a>
                      </MagneticWrap>
                    )}

                    <button
                      type="button"
                      onClick={handleCopyCommission}
                      className="btn-lunar-obsidian inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-2 text-[13px] font-medium text-[#D8DAE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                    >
                      {copiedCommission ? (
                        <motion.span
                          key="copied-summary"
                          initial={{ scale: 0.78, opacity: 0.5 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 520, damping: 24 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Check className="h-3.5 w-3.5 text-[#DFC086]" />
                          <span>Resumen copiado</span>
                        </motion.span>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar resumen</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LunarMinimalFooter meta={meta} />

      {/* Instant Confirmation Toast on Adding to Selección */}
      <SelectionToast
        product={toastProduct}
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        onDismiss={() => setToastProduct(null)}
      />

      {/* Product Atelier Quick-View Modal */}
      <ProductAtelierModal
        meta={meta}
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToBag={addToBag}
      />

      {/* Slide-Over Selection Bag Drawer */}
      <SelectionBagDrawer
        open={bagOpen}
        meta={meta}
        items={bag}
        onClose={() => setBagOpen(false)}
        onUpdateQty={updateBagQty}
        onRemove={removeBagItem}
        onClear={clearBag}
      />
    </div>
  );
}
