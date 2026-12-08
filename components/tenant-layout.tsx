// Shared layout pieces for tenant member sites (BASIC / PLUS / PREMIUM).
// Editorial header & localized multi-column footer with clean unboxed typography.

import Link from "next/link";
import {
  MessageCircle,
  MapPin,
  Heart,
  Instagram,
  Mail,
} from "lucide-react";
import { cn, normalizeWhatsAppUrl } from "@/lib/utils";
import { AfroBellaScrollProgress } from "@/components/ui/afrobella-micro-interactions";
import { TenantMobileMenu } from "./client-interactions";

export type TenantMeta = {
  title: string;
  description: string;
  avatarUrl: string | null;
  whatsappPhone: string | null;
  email?: string | null;
  ciudad: string | null;
  subdomain: string;
  customDomain: string | null;
  briefAnswers?: Record<string, any> | null;
};

export type NavItem = {
  label: string;
  href: string;
};

export function getTenantBasePath(meta: TenantMeta): string {
  if (meta.customDomain) return "";
  return `/${meta.subdomain}`;
}

export function getDefaultTenantNav(meta: TenantMeta): NavItem[] {
  const base = getTenantBasePath(meta);
  return [
    { label: "Inicio", href: base || "/" },
    { label: "Catálogo", href: `${base}/catalogo` },
    { label: "El Taller", href: `${base}/historia` },
    { label: "Contacto", href: `${base}/contacto` },
  ];
}

export function extractInstagramHandle(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const clean = raw
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//, "")
    .replace(/\/.*$/, "")
    .trim();
  return clean && clean.toLowerCase() !== "no" ? clean : null;
}

export function extractTiktokHandle(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const clean = raw
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/, "")
    .replace(/\/.*$/, "")
    .trim();
  return clean && clean.toLowerCase() !== "no" ? clean : null;
}

export function TenantAvatar({
  meta,
  size = "lg",
  className = "",
}: {
  meta: TenantMeta;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses =
    size === "sm"
      ? "h-9 w-9 text-xs"
      : size === "md"
      ? "h-11 w-11 text-sm"
      : "h-24 w-24 sm:h-28 sm:w-28 text-3xl sm:text-4xl";

  if (meta.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={meta.avatarUrl}
        alt={meta.title}
        className={cn(
          sizeClasses,
          "rounded-full object-cover shadow-sm ring-1 ring-stone-900/10 dark:ring-stone-100/10",
          className
        )}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 font-display font-bold text-white shadow-inner select-none",
        sizeClasses,
        className
      )}
      aria-hidden
    >
      {meta.title[0]?.toUpperCase() || "C"}
    </div>
  );
}

export function whatsappLinkFor(
  meta: TenantMeta,
  opts: { greeting?: boolean; customMessage?: string } = {}
): string | null {
  if (!meta.whatsappPhone) return null;
  const greeting =
    opts.customMessage ||
    (opts.greeting
      ? `¡Hola ${meta.title}! Vi tu vitrina en El Gato Colectivo y me gustaría consultar información sobre tus creaciones.`
      : undefined);
  return normalizeWhatsAppUrl(meta.whatsappPhone, greeting);
}

/**
 * Clean editorial tenant header with underline micro-interactions and zero enclosed badge clutter.
 */
export function TenantSiteHeader({
  meta,
  nav,
  currentPath = "/",
}: {
  meta: TenantMeta;
  nav?: NavItem[];
  currentPath?: string;
}) {
  const waUrl = whatsappLinkFor(meta, { greeting: true });
  const igHandle = extractInstagramHandle(meta.briefAnswers?.redes?.instagram);
  const igUrl = igHandle ? `https://instagram.com/${igHandle}` : null;
  const effectiveNav = nav && nav.length > 0 ? nav : getDefaultTenantNav(meta);
  const homeHref = getTenantBasePath(meta) || "/";
  const isAfroBella = meta.subdomain?.toLowerCase() === "afrobella";
  const creador = (meta.briefAnswers?.creador as string) || null;

  if (isAfroBella) {
    return (
      <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3 pb-1 pointer-events-none">
        <div className="pointer-events-auto mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 rounded-full border border-[#E8D5CE]/90 bg-[#FAF5EF]/82 px-3.5 sm:px-5 text-[#381D23] backdrop-blur-xl shadow-[0_10px_30px_-10px_rgba(56,29,35,0.14)]">
          {/* Brand Lockup */}
          <Link
            href={homeHref}
            className="group flex items-center gap-2.5 min-w-0 rounded-full py-1 pr-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3324E]/40"
          >
            <TenantAvatar
              meta={meta}
              size="sm"
              className="h-8 w-8 sm:h-9 sm:w-9 ring-1 ring-[#E8D5CE] transition-transform duration-300 group-hover:scale-105 shrink-0"
            />
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-display text-[15px] sm:text-base font-bold tracking-tight text-[#381D23] group-hover:text-[#A3324E] truncate transition-colors">
                {meta.title}
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-[#A3324E]/80 font-semibold">
                {meta.ciudad || "Cali"}
              </span>
            </div>
          </Link>

          {/* Center Segmented Nav Rail */}
          {effectiveNav.length > 0 && (
            <nav
              className="hidden md:flex items-center gap-0.5 rounded-full bg-[#F2E6DF]/80 p-1 border border-[#E8D5CE]/60"
              aria-label="Navegación del taller"
            >
              {effectiveNav.map((item) => {
                const active =
                  currentPath === item.href ||
                  (item.href !== "/" && item.href !== homeHref && currentPath.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={active}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full text-xs transition-all duration-200 hover:-translate-y-[0.5px] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3324E]/40",
                      active
                        ? "bg-white text-[#381D23] font-semibold shadow-2xs"
                        : "text-[#5E484E] hover:text-[#381D23] font-medium"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {igUrl && (
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram de ${meta.title}`}
                className="hidden sm:inline-flex items-center justify-center h-10 w-10 rounded-full text-[#5E484E] hover:text-[#A3324E] hover:bg-[#E8D5CE]/40 transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
            )}

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#A3324E] to-[#88243D] hover:brightness-110 hover:-translate-y-[0.5px] text-white px-4 min-h-[42px] text-xs font-semibold shadow-sm shadow-[#A3324E]/25 transition-all active:scale-95"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:rotate-12" />
                <span>Asesoría</span>
              </a>
            )}

            <TenantMobileMenu
              nav={effectiveNav}
              currentPath={currentPath}
              homeHref={homeHref}
              igUrl={igUrl}
              igHandle={igHandle}
            />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-colors backdrop-blur-md",
        isAfroBella
          ? "border-b border-rose-200/90 bg-[#FFF5EE]/92 text-[#2D181D]"
          : "border-b border-stone-200/80 bg-[#FAF7F2]/92 text-stone-900 dark:border-stone-800/80 dark:bg-stone-950/92 dark:text-stone-100"
      )}
    >
      <div className="container flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Modern Localized Brand Lockup with live workshop status dot */}
        <Link
          href={homeHref}
          className="group flex items-center gap-3 min-w-0 rounded-xl p-1 -ml-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <div className="relative shrink-0">
            <TenantAvatar
              meta={meta}
              size="sm"
              className={cn(
                "transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1 shrink-0",
                isAfroBella
                  ? "ring-2 ring-rose-400/80 shadow-[0_0_12px_rgba(244,114,182,0.3)]"
                  : "ring-1 ring-stone-300/80 dark:ring-stone-700"
              )}
            />
            {/* Live active dot */}
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5"
              title="Taller artesanal abierto en Santiago de Cali"
            >
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-white dark:border-stone-900" />
            </span>
          </div>

          <div className="flex flex-col min-w-0">
            <span
              className={cn(
                "font-display text-base font-bold tracking-tight truncate transition-colors",
                isAfroBella
                  ? "text-[#281318] group-hover:text-rose-700"
                  : "text-stone-950 dark:text-stone-50 group-hover:text-amber-800 dark:group-hover:text-amber-400"
              )}
            >
              {meta.title}
            </span>
            <span
              className={cn(
                "flex items-center gap-1.5 text-[11px] font-medium truncate",
                isAfroBella ? "text-rose-800/80 font-mono" : "text-stone-500 dark:text-stone-400"
              )}
            >
              <MapPin className="h-3 w-3 text-rose-500 shrink-0" />
              <span>{meta.ciudad || "Santiago de Cali"}</span>
              {creador && <span className="opacity-80">· Taller de {creador}</span>}
            </span>
          </div>
        </Link>

        {/* Center / Desktop Navigation with refined pill & micro-interaction transitions */}
        {effectiveNav.length > 0 && (
          <nav className="hidden items-center gap-1.5 md:flex" aria-label="Navegación del taller">
            {effectiveNav.map((item) => {
              const active =
                currentPath === item.href ||
                (item.href !== "/" && item.href !== homeHref && currentPath.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  className={cn(
                    "px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2",
                    isAfroBella
                      ? active
                        ? "bg-rose-200/90 text-rose-950 shadow-2xs font-bold"
                        : "text-[#5A3841] hover:text-[#281318] hover:bg-rose-100/60"
                      : active
                      ? "bg-amber-100 text-amber-950 dark:bg-amber-950/80 dark:text-amber-200 font-bold"
                      : "text-stone-600 hover:text-stone-950 hover:bg-stone-100/70 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-900"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right actions: Instagram subtle icon + clean WhatsApp CTA + mobile menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {igUrl && (
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram de ${meta.title}`}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full transition-all duration-200 hover:scale-105",
                isAfroBella
                  ? "text-rose-900 hover:text-pink-600 hover:bg-rose-100/60"
                  : "text-stone-600 dark:text-stone-400 hover:text-pink-600 dark:hover:text-pink-400 hover:bg-stone-100 dark:hover:bg-stone-900"
              )}
            >
              <Instagram className="h-4 w-4 text-pink-600" />
              <span className="hidden lg:inline">@{igHandle}</span>
            </a>
          )}

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group relative inline-flex items-center justify-center gap-2 rounded-full px-4 min-h-[42px] text-xs font-bold shadow-xs hover:shadow-md transition-all duration-300 hover:scale-105 active:scale-95",
                isAfroBella
                  ? "bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-emerald-500/25"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white"
              )}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-100" />
              </span>
              <MessageCircle className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:rotate-12" />
              <span>WhatsApp</span>
            </a>
          )}

          <TenantMobileMenu
            nav={effectiveNav}
            currentPath={currentPath}
            homeHref={homeHref}
            igUrl={igUrl}
            igHandle={igHandle}
          />
        </div>
      </div>
    </header>
  );
}

/**
 * Sticky Floating WhatsApp CTA for mobile & desktop.
 */
export function FloatingWhatsAppCTA({ meta }: { meta: TenantMeta }) {
  const url = whatsappLinkFor(meta, { greeting: true });
  if (!url) return null;
  const isAfroBella = meta.subdomain?.toLowerCase() === "afrobella";

  return (
    <aside
      aria-label="Contacto directo por WhatsApp con el creador"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 sm:bottom-6 sm:right-6"
    >
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Conversar por WhatsApp con ${meta.title}`}
        className={cn(
          "group relative flex min-h-[48px] items-center gap-2.5 rounded-full px-4 py-3 text-white transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2",
          isAfroBella
            ? "bg-gradient-to-r from-[#381D23] to-[#A3324E] border border-[#E8D5CE]/30 shadow-[0_12px_28px_-6px_rgba(163,50,78,0.45)] focus:ring-[#A3324E]"
            : "bg-emerald-600 hover:bg-emerald-500 shadow-[0_10px_25px_-5px_rgba(16,185,129,0.45)] focus:ring-emerald-500"
        )}
      >
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-80",
              isAfroBella ? "bg-emerald-300" : "bg-emerald-200"
            )}
          />
          <span
            className={cn(
              "relative inline-flex h-2.5 w-2.5 rounded-full",
              isAfroBella ? "bg-emerald-400" : "bg-emerald-100"
            )}
          />
        </span>
        <MessageCircle className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:rotate-12" />
        <div className="flex flex-col text-left">
          <span
            className={cn(
              "text-[10px] font-bold leading-none tracking-wider uppercase",
              isAfroBella ? "text-rose-200" : "text-emerald-100"
            )}
          >
            {isAfroBella ? "Cali · En línea" : "En línea"}
          </span>
          <span className="text-xs font-bold leading-tight mt-0.5">
            {isAfroBella ? "Chatear con Isabella" : "Escribir al taller"}
          </span>
        </div>
      </a>
    </aside>
  );
}

/**
 * Multi-column localized artisanal footer for every brand storefront.
 */
export function TenantSiteFooter({ meta }: { meta: TenantMeta }) {
  const waUrl = whatsappLinkFor(meta, { greeting: true });
  const igHandle = extractInstagramHandle(meta.briefAnswers?.redes?.instagram);
  const igUrl = igHandle ? `https://instagram.com/${igHandle}` : null;
  const tiktokHandle = extractTiktokHandle(meta.briefAnswers?.redes?.tiktok);
  const tiktokUrl = tiktokHandle ? `https://tiktok.com/@${tiktokHandle}` : null;
  const base = getTenantBasePath(meta);
  const nav = getDefaultTenantNav(meta);
  const creador = (meta.briefAnswers?.creador as string) || null;
  const metodosPago = Array.isArray(meta.briefAnswers?.metodosPago) && meta.briefAnswers.metodosPago.length > 0
    ? (meta.briefAnswers.metodosPago as string[]).slice(0, 4).join(", ")
    : "Nequi, Daviplata, Bancolombia o efectivo en bazares";

  return (
    <footer className="border-t border-stone-200/80 bg-stone-950 text-stone-300 pt-12 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] sm:pb-12 transition-colors">
      <div className="container max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 pb-10 border-b border-stone-800/80 md:grid-cols-12">
          {/* Col 1: Brand summary & direct verified contacts */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <TenantAvatar meta={meta} size="md" className="ring-1 ring-amber-500/40 shrink-0" />
              <div>
                <h3 className="font-display text-lg font-bold text-stone-50 leading-tight">
                  {meta.title}
                </h3>
                <p className="text-xs text-stone-400 mt-0.5 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-amber-500 shrink-0" />
                  <span>{meta.ciudad || "Santiago de Cali"}, Valle del Cauca</span>
                  {creador && <span className="text-stone-500">· Taller de {creador}</span>}
                </p>
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
              {meta.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] py-2 font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp directo</span>
                </a>
              )}
              {igUrl && (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] py-2 font-medium text-stone-300 hover:text-pink-400"
                >
                  <Instagram className="h-3.5 w-3.5 text-pink-400" />
                  <span>@{igHandle}</span>
                </a>
              )}
              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] py-2 font-medium text-stone-300 hover:text-stone-100"
                >
                  <span>TikTok @{tiktokHandle}</span>
                </a>
              )}
              {meta.email && !meta.email.endsWith(".test") && (
                <a
                  href={`mailto:${meta.email}`}
                  className="link-underline inline-flex items-center gap-1.5 min-h-[44px] py-2 font-medium text-stone-300 hover:text-amber-300"
                >
                  <Mail className="h-3.5 w-3.5 text-amber-400" />
                  <span>{meta.email}</span>
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Navigation across multi-pages */}
          <div className="md:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500 mb-3">
              Navegación del Taller
            </h4>
            <ul className="space-y-0.5 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline inline-flex items-center min-h-[44px] min-w-[44px] text-stone-300 hover:text-stone-50 py-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Cali logistics & platform alliance */}
          <div className="md:col-span-4 space-y-3 text-xs text-stone-400 leading-relaxed">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500">
              Entregas y Pagos en Cali
            </h4>
            <p>
              Domicilios express el mismo día en Santiago de Cali y despachos asegurados a toda Colombia vía Inter Rapidísimo y Servientrega.
            </p>
            <p className="text-stone-300 font-medium">
              Pagos directos al creador sin intermediarios: {metodosPago}.
            </p>
            <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between">
              <span className="text-[11px] text-stone-400">Vitrina certificada:</span>
              <Link
                href="https://gatocolectivo.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-semibold text-amber-400 hover:text-amber-300 text-xs inline-flex items-center min-h-[44px] py-2 px-1"
              >
                El Gato Colectivo · Cali
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} {meta.title} · Santiago de Cali, Colombia.
          </p>
          <div className="flex items-center gap-1.5 text-stone-400 text-[11px]">
            <span>Hecho a mano con</span>
            <Heart className="h-3 w-3 text-amber-500 fill-amber-500 inline" />
            <span>en el Valle del Cauca</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function HeroWhatsAppCTA({
  meta,
  className = "",
  label = "Conversar con el creador",
}: {
  meta: TenantMeta;
  className?: string;
  label?: string;
}) {
  const url = whatsappLinkFor(meta, { greeting: true });
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group relative inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 px-6 py-3.5 sm:px-8 sm:py-4 font-semibold text-white shadow-[0_10px_25px_-5px_rgba(16,185,129,0.35)] transition-all duration-300 hover:scale-[1.02] hover:bg-emerald-500 active:scale-[0.98]",
        className
      )}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-100" />
      </span>
      <MessageCircle className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
      <span className="text-sm sm:text-base tracking-wide font-bold">{label}</span>
    </a>
  );
}

export function TenantShell({
  meta,
  nav,
  currentPath = "/",
  hideFloatingWhatsApp = false,
  hideHeader = false,
  hideFooter = false,
  children,
}: {
  meta: TenantMeta;
  nav?: NavItem[];
  currentPath?: string;
  hideFloatingWhatsApp?: boolean;
  hideHeader?: boolean;
  hideFooter?: boolean;
  children: React.ReactNode;
}) {
  const isAfroBella = meta.subdomain?.toLowerCase() === "afrobella";

  return (
    <div
      className={cn(
        "tenant-body min-h-screen text-stone-900 selection:bg-amber-200 selection:text-amber-950 dark:bg-stone-950 dark:text-stone-100 flex flex-col antialiased",
        isAfroBella ? "bg-[#FAF5EF]" : "bg-[#FAF7F2]"
      )}
    >
      {isAfroBella && <AfroBellaScrollProgress />}
      {!hideHeader && <TenantSiteHeader meta={meta} nav={nav} currentPath={currentPath} />}
      <main id="main" tabIndex={-1} className="flex-1">
        {children}
      </main>
      {!hideFooter && <TenantSiteFooter meta={meta} />}
      {!hideFloatingWhatsApp && !isAfroBella && <FloatingWhatsAppCTA meta={meta} />}
    </div>
  );
}
