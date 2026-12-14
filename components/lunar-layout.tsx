"use client";

import * as React from "react";
import {
  motion,
  useScroll,
  useSpring,
  useMotionValue,
  AnimatePresence,
} from "framer-motion";
import {
  Menu,
  X,
  ArrowUp,
  ArrowUpRight,
  Instagram,
  Mail,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  extractInstagramHandle,
  whatsappLinkFor,
  type TenantMeta,
} from "./tenant-layout";
import { MagneticWrap } from "./lunar-micro-interactions";

const NAV_ITEMS = [
  { id: "coleccion", label: "Colección", href: "#coleccion" },
  { id: "fases", label: "Fases", href: "#fases" },
  { id: "atelier", label: "Atelier", href: "#atelier" },
  { id: "encargos", label: "Encargos", href: "#encargos" },
];

/**
 * Architectural full-bleed luxury maison header:
 * Transparent and completely borderless over the lunar hero, transitioning
 * into a crisp obsidian edge-to-edge bar with a hairline scroll indicator.
 */
export function LunarMinimalHeader({
  bagCount,
  onOpenBag,
}: {
  bagCount: number;
  onOpenBag: () => void;
}) {
  const [scrolled, setScrolled] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string>("");
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -52% 0px", threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        scrolled || mobileOpen
          ? "border-b border-white/[0.08] bg-[#07080B]/95 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.92)]"
          : "border-b border-transparent bg-gradient-to-b from-[#07080B]/75 via-[#07080B]/30 to-transparent"
      )}
    >
      {/* Keyboard Skip Link */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#DFC086] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#07080B] focus:outline-none focus:ring-2 focus:ring-white"
      >
        Saltar al contenido principal
      </a>

      <div
        className={cn(
          "mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-8",
          scrolled ? "h-16" : "h-20"
        )}
      >
        {/* Zone 1: Brand Wordmark with delicate lunar crescent mark */}
        <a
          href="#inicio"
          className="group inline-flex items-center gap-2.5 rounded-sm py-1 font-display text-[21px] font-medium tracking-[0.05em] text-[#F8F5EE] transition-colors duration-200 hover:text-[#E5CA94] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="text-[#DFC086] transition-transform duration-300 ease-out group-hover:-rotate-12"
          >
            <path
              d="M11.6 10.65A5.6 5.6 0 0 1 5.35 2.4a5.8 5.8 0 1 0 8.25 8.25 5.5 5.5 0 0 1-2 0Z"
              fill="currentColor"
            />
          </svg>
          <span>Luz de Luna</span>
        </a>

        {/* Zone 2: 4 airy single-line editorial navigation links */}
        <nav
          className="hidden md:flex items-center gap-9 lg:gap-11"
          aria-label="Navegación principal"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "lunar-link relative rounded-sm px-0.5 py-1.5 text-[13px] font-medium tracking-[0.03em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                  isActive ? "text-[#F8F5EE]" : "text-[#B5B9C9] hover:text-[#F8F5EE]"
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="lunar-nav-indicator"
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#E5CA94] to-[#C8A464] shadow-[0_0_8px_rgba(229,202,148,0.65)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Crisp Architectural Selección Action + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <MagneticWrap strength={0.18} maxOffset={5}>
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={
                bagCount > 0
                  ? `Abrir tu selección (${bagCount} piezas)`
                  : "Abrir tu selección"
              }
              className="group relative inline-flex min-h-[40px] items-center gap-2.5 rounded-md border border-white/[0.14] bg-white/[0.025] px-4 py-2 text-[13px] font-medium tracking-[0.02em] text-[#F8F5EE] transition-all duration-200 hover:border-[#DFC086]/60 hover:bg-[#DFC086]/[0.08] hover:text-[#FFF8EB] active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#DFC086] transition-transform duration-200 group-hover:-translate-y-0.5" />
              <span>Selección</span>
              {bagCount > 0 && (
                <motion.span
                  key={bagCount}
                  initial={{ scale: 0.65, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-[4px] bg-[#DFC086] px-1.5 font-mono text-[11px] font-semibold text-[#07080B] tabular-nums"
                >
                  {bagCount}
                </motion.span>
              )}
            </button>
          </MagneticWrap>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.14] bg-white/[0.025] text-[#F8F5EE] transition-all duration-200 hover:border-[#DFC086]/60 hover:bg-[#DFC086]/[0.08] active:scale-95 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Edge-to-edge brushed champagne scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-[#C8A464]/35 via-[#E5CA94] to-[#C8A464] transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Full-width Architectural Mobile Navigation Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Menú móvil"
            className="border-t border-white/[0.08] bg-[#080A10]/98 px-6 py-4 shadow-[0_24px_48px_rgba(0,0,0,0.9)] md:hidden"
          >
            <ul className="mx-auto flex max-w-6xl flex-col divide-y divide-white/[0.06]">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: idx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="group flex min-h-[48px] items-center justify-between text-sm font-medium text-[#F8F5EE] transition-colors hover:text-[#E5CA94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#A7ACBE] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#DFC086]" />
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/**
 * Elevated Nocturnal Architectural Footer with WCAG AA contrast,
 * soft moonlight crown glow, and luminous hover micro-interactions.
 */
export function LunarMinimalFooter({ meta }: { meta: TenantMeta }) {
  const waUrl = whatsappLinkFor(meta, { greeting: true });
  const igHandle =
    extractInstagramHandle(meta.briefAnswers?.redes?.instagram) ||
    extractInstagramHandle(meta.briefAnswers?.instagram);
  const igUrl = igHandle ? `https://instagram.com/${igHandle}` : null;

  const glowRawX = useMotionValue(0);
  const glowX = useSpring(glowRawX, { stiffness: 120, damping: 26 });

  const handleFooterMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    glowRawX.set(nx * 260);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      onPointerMove={handleFooterMove}
      onPointerLeave={() => glowRawX.set(0)}
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#050609] text-[#B2B6C6]"
    >
      {/* Pointer-following moonlight ambient crown along the top edge of the footer */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX }}
        className="pointer-events-none absolute left-1/2 top-0 h-56 w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,178,114,0.14),transparent_68%)] blur-2xl"
      />

      <div className="container relative z-10 max-w-6xl py-16 sm:py-20">
        {/* Top Row: Editorial Monumental Signature + Back-to-Orbit */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-12 md:flex-row md:items-end">
          <div className="max-w-lg">
            <p className="text-[13px] font-medium text-[#DFC086]">
              {meta.ciudad || "Granada & Chipichape, Cali"} · Valle del Cauca
            </p>
            <h2 className="mt-3 font-display text-3xl font-normal tracking-tight text-[#F8F5EE] sm:text-5xl">
              Luz de Luna Accesorios
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B2B6C6]">
              Orfebrería textil en mostacilla checa calibrada, acero quirúrgico 316L y relojería minimalista diseñada para acompañarte con ligereza todos los días.
            </p>
          </div>

          <MagneticWrap strength={0.22} maxOffset={6}>
            <button
              type="button"
              onClick={scrollToTop}
              className="btn-lunar-obsidian group inline-flex min-h-[44px] w-fit items-center gap-2.5 rounded-full px-5 py-2 text-[13px] font-medium text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
            >
              <span>Volver a la órbita</span>
              <span className="relative flex h-4 w-4 items-center justify-center overflow-hidden">
                <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-4" />
                <ArrowUp className="absolute h-3.5 w-3.5 translate-y-4 text-[#DFC086] transition-transform duration-200 ease-out group-hover:translate-y-0" />
              </span>
            </button>
          </MagneticWrap>
        </div>

        {/* Middle 3-Column Architectural Grid */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Navigation */}
          <div className="lg:col-span-3">
            <h3 className="text-[13px] font-medium text-[#F8F5EE]">Navegación</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="lunar-link inline-flex min-h-[36px] items-center text-[#B2B6C6] transition-colors hover:text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Deliveries & Payments */}
          <div className="lg:col-span-5">
            <h3 className="text-[13px] font-medium text-[#F8F5EE]">
              Envíos y medios de pago
            </h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B2B6C6]">
              Domicilios el mismo día en Santiago de Cali y despachos asegurados a toda Colombia. Pago directo al taller sin intermediarios.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#DCDEE8]">
              <span>Nequi</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span>Daviplata</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span>Bancolombia</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span>Contraentrega en Cali</span>
            </div>
          </div>

          {/* Column 3: Direct Contact */}
          <div className="lg:col-span-4">
            <h3 className="text-[13px] font-medium text-[#F8F5EE]">Contacto directo</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {waUrl && (
                <li>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lunar-link group inline-flex min-h-[40px] items-center gap-2 text-[#E5CA94] transition-colors hover:text-[#F6E2B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <span>WhatsApp del taller</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </li>
              )}
              {igUrl && igHandle && (
                <li>
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lunar-link inline-flex min-h-[40px] items-center gap-2 text-[#D2D4E0] transition-colors hover:text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    <Instagram className="h-4 w-4 shrink-0" />
                    <span>@{igHandle}</span>
                  </a>
                </li>
              )}
              {meta.email && (
                <li>
                  <a
                    href={`mailto:${meta.email}`}
                    className="lunar-link inline-flex min-h-[40px] items-center gap-2 text-[#D2D4E0] transition-colors hover:text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>{meta.email}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Line (WCAG AA compliant contrast) */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-8 text-[13px] text-[#9CA0B2] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {meta.title} · Santiago de Cali, Colombia.
          </p>
          <p>Acero quirúrgico 316L · Cristal mineral · Mostacilla checa</p>
        </div>
      </div>
    </footer>
  );
}
