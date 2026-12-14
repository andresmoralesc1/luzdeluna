"use client";

import * as React from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useInView,
} from "framer-motion";
import {
  X,
  Plus,
  Minus,
  MessageCircle,
  Check,
  Share2,
  Trash2,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatProductCOP, type LunarProduct } from "@/lib/brand-data";
import { whatsappLinkFor, type TenantMeta } from "./tenant-layout";
import type { LunarPhaseKey } from "./ui/lunar-jewel-orbit";

export type BagEntry = {
  product: LunarProduct;
  finish: string;
  quantity: number;
};

const FOCUSABLE_SEL =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Shared accessible dialog hook:
 * - Locks body scroll while open
 * - Captures and restores prior focus on close
 * - Traps Tab / Shift+Tab inside the dialog container
 * - Closes cleanly on Escape
 */
function useDialogAccessibility(
  open: boolean,
  containerRef: React.RefObject<HTMLElement | null>,
  onClose: () => void
) {
  React.useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog on next paint
    const focusTimer = window.setTimeout(() => {
      const root = containerRef.current;
      if (!root) return;
      const firstFocusable = root.querySelector<HTMLElement>(FOCUSABLE_SEL);
      if (firstFocusable) firstFocusable.focus();
      else root.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const root = containerRef.current;
        if (!root) return;
        const focusables = Array.from(
          root.querySelectorAll<HTMLElement>(FOCUSABLE_SEL)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !root.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !root.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, containerRef, onClose]);
}

/**
 * Precision minimalist geometric SVG glyph for each lunar phase.
 */
export function MoonPhaseGlyph({
  phase,
  size = 18,
  active = false,
  className = "",
}: {
  phase: LunarPhaseKey;
  size?: number;
  active?: boolean;
  className?: string;
}) {
  const stroke = active ? "#E2C387" : "currentColor";
  const fill = active ? "#E2C387" : "currentColor";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 transition-transform duration-200", className)}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke={stroke}
        strokeWidth="1.25"
        opacity={active ? 1 : 0.72}
      />
      {phase === "Luna Nueva" && (
        <path
          d="M12 3.2A8.8 8.8 0 0 0 12 20.8A10.4 10.4 0 0 1 12 3.2Z"
          fill={fill}
          opacity="0.92"
        />
      )}
      {phase === "Cuarto Creciente" && (
        <path d="M12 3A9 9 0 0 1 12 21V3Z" fill={fill} opacity="0.95" />
      )}
      {phase === "Luna Llena" && (
        <circle cx="12" cy="12" r="6.8" fill={fill} opacity="0.95" />
      )}
      {phase === "Luna Menguante" && (
        <path d="M12 3A9 9 0 0 0 12 21V3Z" fill={fill} opacity="0.95" />
      )}
    </svg>
  );
}

/**
 * Subtle magnetic pointer-attraction wrapper for primary CTAs & iconic buttons.
 * Uses compositor-only spring transforms; skips touch pointers and reduced motion.
 */
export function MagneticWrap({
  children,
  strength = 0.2,
  maxOffset = 6,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  maxOffset?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.45 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
    rawY.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered sculptural precision metric count-up (e.g. "316L", "< 4 g", "100%").
 * Renders the final value immediately for SSR/reduced-motion and eases smoothly on view.
 */
export function CountUpMetric({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const match = value.match(/^([^0-9]*)(\d+)(.*)$/);
  const prefix = match?.[1] ?? "";
  const target = match ? parseInt(match[2], 10) : null;
  const suffix = match?.[3] ?? "";

  const [displayNum, setDisplayNum] = React.useState<number | null>(target);

  React.useEffect(() => {
    if (!inView || target === null) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayNum(target);
      return;
    }

    const duration = target > 50 ? 950 : 620;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.max(1, Math.round(eased * target));
      setDisplayNum(next);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayNum(target);
      }
    };

    setDisplayNum(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref} className={className}>
      {target !== null ? `${prefix}${displayNum ?? target}${suffix}` : value}
    </span>
  );
}

/**
 * Illuminated 3D-shaded Glowing Lunar Sphere + Interactive Parallax Orbital Filigree
 * for the Lunar Phase Observatory card.
 */
export function SculptedLunarVisual({ phase }: { phase: LunarPhaseKey }) {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const moonX = useSpring(rawX, { stiffness: 180, damping: 24 });
  const moonY = useSpring(rawY, { stiffness: 180, damping: 24 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    rawX.set(nx * 14);
    rawY.set(ny * 10);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const phaseShadow: Record<
    LunarPhaseKey,
    { shadowOffset: string; rimGlow: string; auraColor: string }
  > = {
    "Luna Nueva": {
      shadowOffset: "translateX(8%) scale(0.96)",
      rimGlow:
        "inset -5px 0 14px rgba(232,205,152,0.72), inset 14px 0 24px rgba(5,6,10,0.98)",
      auraColor: "rgba(216,182,118,0.22)",
    },
    "Cuarto Creciente": {
      shadowOffset: "translateX(-46%) scale(1.02)",
      rimGlow:
        "inset -18px -6px 26px rgba(246,238,220,0.22), inset 12px 4px 26px rgba(6,8,14,0.88)",
      auraColor: "rgba(222,196,144,0.28)",
    },
    "Luna Llena": {
      shadowOffset: "translateX(-115%) scale(0.8)",
      rimGlow:
        "inset -8px -10px 28px rgba(176,164,142,0.35), 0 0 44px rgba(240,224,188,0.35)",
      auraColor: "rgba(244,230,196,0.34)",
    },
    "Luna Menguante": {
      shadowOffset: "translateX(46%) scale(1.02)",
      rimGlow:
        "inset 18px -6px 26px rgba(232,226,216,0.22), inset -12px 4px 26px rgba(6,8,14,0.88)",
      auraColor: "rgba(182,198,230,0.24)",
    },
  };

  const cfg = phaseShadow[phase];

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-[20px] border border-white/[0.07] bg-gradient-to-b from-[#0E121D] via-[#090B12] to-[#07080C] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:h-56"
    >
      <motion.div
        aria-hidden="true"
        style={{ x: moonX, y: moonY }}
        className="pointer-events-none absolute h-52 w-52 rounded-full blur-3xl transition-colors duration-500"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background: `radial-gradient(circle, ${cfg.auraColor} 0%, transparent 70%)`,
          }}
        />
      </motion.div>

      <svg
        viewBox="0 0 360 180"
        aria-hidden="true"
        className="pointer-events-none absolute h-full w-full opacity-85"
      >
        <defs>
          <linearGradient id="orbitGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C8A464" stopOpacity="0.05" />
            <stop offset="32%" stopColor="#E6CA92" stopOpacity="0.6" />
            <stop offset="68%" stopColor="#E5E8F0" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#C8A464" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <g className="animate-lunar-drift">
          <ellipse
            cx="180"
            cy="90"
            rx="132"
            ry="34"
            fill="none"
            stroke="url(#orbitGoldGrad)"
            strokeWidth="1"
          />
          <circle cx="82" cy="112" r="2.6" fill="#E8CD96" />
          <circle cx="276" cy="68" r="2.2" fill="#F2EFE8" />
        </g>
        <ellipse
          cx="180"
          cy="90"
          rx="102"
          ry="24"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.75"
          strokeDasharray="2 5"
          transform="rotate(9 180 90)"
        />
        <circle cx="228" cy="111" r="1.8" fill="#C8A464" />
      </svg>

      <motion.div
        style={{ x: moonX, y: moonY }}
        className="relative h-28 w-28 overflow-hidden rounded-full sm:h-32 sm:w-32"
      >
        <div
          className="relative h-full w-full overflow-hidden rounded-full"
          style={{
            background:
              "radial-gradient(circle at 36% 32%, #FAF6EC 0%, #DFD8C8 36%, #9E9B95 72%, #3D3F49 100%)",
            boxShadow: `${cfg.rimGlow}, 0 22px 46px -8px rgba(0,0,0,0.92)`,
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-45 mix-blend-multiply"
            style={{
              backgroundImage:
                "radial-gradient(circle at 28% 36%, rgba(45,48,58,0.6) 0%, transparent 24%), radial-gradient(circle at 64% 58%, rgba(35,38,48,0.55) 0%, transparent 28%), radial-gradient(circle at 52% 24%, rgba(60,64,74,0.45) 0%, transparent 16%), radial-gradient(circle at 38% 72%, rgba(42,46,56,0.5) 0%, transparent 20%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute -inset-2 rounded-full bg-[#07090F] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: cfg.shadowOffset,
              boxShadow: "0 0 20px 10px #07090F",
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Smooth compositor-only entrance wrapper.
 */
export function LunarReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.44, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Interactive sculpted obsidian card with pointer-tracking champagne sheen,
 * gentle 3D perspective tilt on mouse hover, and full keyboard accessibility.
 */
export function SpotlightCard({
  children,
  className = "",
  onClick,
  ariaLabel,
  tilt = true,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
  tilt?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--spot-x", `${x}px`);
    el.style.setProperty("--spot-y", `${y}px`);

    if (tilt && e.pointerType === "mouse") {
      const nx = x / r.width - 0.5;
      const ny = y / r.height - 0.5;
      el.style.setProperty("--tilt-x", `${(-ny * 4.2).toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${(nx * 4.2).toFixed(2)}deg`);
    }
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    // Only fire if the event target is the card itself so nested buttons act normally
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      ref={ref}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? ariaLabel : undefined}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "lunar-card rounded-[24px]",
        onClick &&
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080B]",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Floating obsidian feedback toast when a piece is added to Selección,
 * giving instant confirmation, an animated golden countdown hairline,
 * and 1-tap jump to open the Selection drawer.
 */
export function SelectionToast({
  product,
  bagCount,
  onOpenBag,
  onDismiss,
}: {
  product: LunarProduct | null;
  bagCount: number;
  onOpenBag: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-4 z-40 sm:bottom-6 sm:right-6"
    >
      <AnimatePresence mode="wait">
        {product && (
          <motion.div
            key={`${product.id}-${bagCount}`}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="obsidian-surface pointer-events-auto relative overflow-hidden flex items-center gap-3.5 rounded-2xl p-3 pr-3.5 text-[#F8F5EE] shadow-[inset_0_1px_0_rgba(255,244,216,0.18),0_22px_50px_-10px_rgba(0,0,0,0.92)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.photos[0]?.url}
              alt=""
              referrerPolicy="no-referrer"
              className="h-12 w-12 shrink-0 rounded-xl object-cover bg-[#090B12] ring-1 ring-white/12"
            />
            <div className="min-w-0 max-w-[180px] sm:max-w-[220px]">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#DFC086]">
                <Check className="h-3 w-3" />
                <span>Guardado en tu selección ({bagCount})</span>
              </p>
              <p className="truncate text-[13px] font-medium text-[#F8F5EE]">
                {product.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenBag();
              }}
              className="btn-lunar-gold inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Ver</span>
            </button>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cerrar aviso"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A7ACBE] transition-colors hover:bg-white/[0.06] hover:text-[#F8F5EE]"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            {/* Razor-thin auto-dismiss progress hairline */}
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3.8, ease: "linear" }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#C8A464] via-[#F2D8A3] to-[#C8A464]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Luxury Quick-View Atelier Modal with scroll-lock, focus trap,
 * rounded nested framing, finish selector, and live subtotal.
 */
export function ProductAtelierModal({
  meta,
  product,
  onClose,
  onAddToBag,
}: {
  meta: TenantMeta;
  product: LunarProduct | null;
  onClose: () => void;
  onAddToBag: (product: LunarProduct, finish: string, quantity: number) => void;
}) {
  const [finish, setFinish] = React.useState("");
  const [quantity, setQuantity] = React.useState(1);
  const [note, setNote] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [addedFeedback, setAddedFeedback] = React.useState(false);
  const [loupe, setLoupe] = React.useState<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 50,
    y: 50,
  });
  const dialogRef = React.useRef<HTMLDivElement | null>(null);

  useDialogAccessibility(Boolean(product), dialogRef, onClose);

  React.useEffect(() => {
    if (product) {
      setFinish(product.finishes[0] || "Acero Quirúrgico 316L");
      setQuantity(1);
      setNote("");
      setAddedFeedback(false);
      setLoupe({ active: false, x: 50, y: 50 });
    }
  }, [product]);

  const subtotalText = product ? formatProductCOP(product.priceCents * quantity) : "";

  const waUrl = React.useMemo(() => {
    if (!product) return null;
    const noteLine = note.trim() ? `\nNota especial: ${note.trim()}` : "";
    const msg = `Hola ${meta.title}, me interesa encargar "${product.title}" (${quantity} ud. · ${finish} · ${subtotalText} COP).${noteLine}\n¿Confirmamos disponibilidad para entrega en Cali o envío nacional?`;
    return whatsappLinkFor(meta, { customMessage: msg });
  }, [meta, product, finish, quantity, note, subtotalText]);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleAdd = () => {
    if (!product) return;
    onAddToBag(product, finish, quantity);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 550);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle de ${product.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="obsidian-surface relative grid w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] text-[#F8F5EE] focus:outline-none md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle de pieza"
              className="btn-lunar-obsidian absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Editorial Photo with interactive jewelry loupe zoom on hover */}
            <div className="p-3 sm:p-4">
              <div
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const r = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - r.left) / r.width) * 100;
                  const y = ((e.clientY - r.top) / r.height) * 100;
                  setLoupe({ active: true, x, y });
                }}
                onPointerLeave={() => setLoupe((l) => ({ ...l, active: false }))}
                className="group/loupe relative aspect-square h-full cursor-zoom-in overflow-hidden rounded-[20px] bg-[#06080D] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] md:aspect-auto md:min-h-[460px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.photos[0]?.url}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  style={{
                    transformOrigin: `${loupe.x}% ${loupe.y}%`,
                    transform: loupe.active ? "scale(1.28)" : "scale(1)",
                  }}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/10 transition-colors duration-300 group-hover/loupe:ring-[#DFC086]/35"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/12 bg-[#07090F]/85 px-2.5 py-1 text-[11px] font-medium text-[#CFD2DE] transition-opacity duration-200 hidden md:inline-block",
                    loupe.active ? "opacity-0" : "opacity-85"
                  )}
                >
                  Pasa el cursor para acercar detalle
                </span>
              </div>
            </div>

            {/* Right Contiguous Purchase Module */}
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div className="space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#B2B6C6]">
                    <span className="text-[#DFC086]">{product.shortCategory}</span>
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                    <span>{product.spec}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-[#F8F5EE] sm:text-3xl">
                    {product.title}
                  </h3>
                  <p className="mt-2 font-mono text-xl text-lunar-metal tabular-nums">
                    {formatProductCOP(product.priceCents)}{" "}
                    <span className="font-sans text-xs text-[#A7ACBE]">COP</span>
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#CFD2DE]">
                  {product.description}
                </p>

                {/* Finish Selector with gliding spring highlight */}
                <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                  <span className="block text-[13px] font-medium text-[#B8BCCB]">
                    Acabado de taller
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.finishes.map((opt) => {
                      const active = finish === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setFinish(opt)}
                          className={cn(
                            "relative min-h-[40px] rounded-xl border px-3.5 py-1.5 text-[13px] transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]",
                            active
                              ? "border-[#DFC086]/65 text-[#F8F5EE]"
                              : "border-white/[0.1] bg-white/[0.02] text-[#B2B6C6] hover:border-white/22 hover:bg-white/[0.05] hover:text-[#F8F5EE]"
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId="modal-finish-highlight"
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-[11px] bg-[#C8A464]/16 shadow-[inset_0_1px_0_rgba(255,244,216,0.22),0_8px_20px_-8px_rgba(200,164,100,0.4)]"
                            />
                          )}
                          <span className="relative z-10">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity & Live Animated Subtotal */}
                <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[13px] text-[#B8BCCB]">Cantidad</span>
                    <div className="inline-flex items-center overflow-hidden rounded-full border border-white/[0.12] bg-[#080A0F] shadow-[inset_0_2px_6px_rgba(0,0,0,0.6)]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Reducir cantidad"
                        className="flex h-10 w-10 items-center justify-center text-[#D2D5E0] transition-colors hover:bg-white/[0.06] hover:text-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DFC086]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <motion.span
                        key={quantity}
                        initial={{ scale: 0.78, opacity: 0.5 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 520, damping: 26 }}
                        className="w-9 text-center font-mono text-[13px] tabular-nums text-[#F8F5EE]"
                      >
                        {quantity}
                      </motion.span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                        aria-label="Aumentar cantidad"
                        className="flex h-10 w-10 items-center justify-center text-[#D2D5E0] transition-colors hover:bg-white/[0.06] hover:text-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DFC086]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs text-[#A7ACBE]">Subtotal</span>
                    <motion.span
                      key={subtotalText}
                      initial={{ opacity: 0.55, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="inline-block font-mono text-sm font-medium text-[#F8F5EE] tabular-nums"
                    >
                      {subtotalText}
                    </motion.span>
                  </div>
                </div>

                {/* Optional Dedication Note */}
                <div>
                  <label
                    htmlFor="atelier-gift-note"
                    className="mb-1.5 block text-[13px] text-[#B8BCCB]"
                  >
                    Nota o empaque para regalo (opcional)
                  </label>
                  <input
                    id="atelier-gift-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ej. Estuche lunar con tarjeta..."
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#07090F] px-3.5 py-2 text-[13px] text-[#F8F5EE] shadow-[inset_0_2px_8px_rgba(0,0,0,0.55)] placeholder:text-[#8E93A6] focus:border-[#DFC086]/65 focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="btn-lunar-gold flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Agregado a tu selección</span>
                    </>
                  ) : (
                    <span>Agregar a tu selección · {subtotalText}</span>
                  )}
                </button>

                <div className="flex items-center justify-between gap-3 pt-1">
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-medium text-[#D2D5E0] transition-colors hover:text-[#DFC086] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Pedir directo por WhatsApp</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] text-[#B2B6C6] transition-colors hover:text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#DFC086]" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? "Enlace copiado" : "Compartir"}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Sculpted Slide-Over Selection Bag Drawer with scroll-lock, focus trap,
 * obsidian depth, and accessible high-contrast copy.
 */
export function SelectionBagDrawer({
  open,
  meta,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: {
  open: boolean;
  meta: TenantMeta;
  items: BagEntry[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  onClear: () => void;
}) {
  const asideRef = React.useRef<HTMLElement | null>(null);
  useDialogAccessibility(open, asideRef, onClose);

  const totalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );
  const totalFormatted = formatProductCOP(totalCents);

  const waUrl = React.useMemo(() => {
    if (items.length === 0) return whatsappLinkFor(meta, { greeting: true });
    const lines = items
      .map(
        (it) =>
          `• ${it.product.title} (${it.finish}) × ${it.quantity} — ${formatProductCOP(
            it.product.priceCents * it.quantity
          )}`
      )
      .join("\n");
    const msg = `Hola ${meta.title}, armé esta selección en tu vitrina:\n\n${lines}\n\nTotal estimado: ${totalFormatted} COP\n\n¿Me confirmas disponibilidad para entrega en Cali o despacho nacional?`;
    return whatsappLinkFor(meta, { customMessage: msg });
  }, [items, meta, totalFormatted]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Selección de piezas"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/78 p-0 sm:p-3"
        >
          <motion.aside
            ref={asideRef}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="obsidian-surface flex h-full w-full max-w-md flex-col justify-between p-6 text-[#F8F5EE] focus:outline-none sm:rounded-[26px] sm:p-8"
          >
            <div className="flex flex-col min-h-0 flex-1">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#F8F5EE]">
                    Tu selección
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#A7ACBE]">
                    {items.length === 0
                      ? "Aún no has guardado piezas"
                      : `${items.reduce((s, i) => s + i.quantity, 0)} pieza(s) lista(s) para cotizar`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar selección"
                  className="btn-lunar-obsidian flex h-10 w-10 items-center justify-center rounded-full text-[#D2D5E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <p className="font-display text-2xl text-[#F8F5EE]">
                    Tu órbita está vacía
                  </p>
                  <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#B2B6C6]">
                    Explora la colección y agrega tus piezas favoritas para solicitar un envío directo en Cali o a toda Colombia.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-lunar-obsidian mt-6 min-h-[44px] rounded-full px-6 py-2 text-[13px] font-medium text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                  >
                    Explorar colección
                  </button>
                </div>
              ) : (
                <ul className="mt-5 flex-1 space-y-3.5 overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {items.map((item, idx) => (
                      <motion.li
                        key={`${item.product.id}-${item.finish}`}
                        layout
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24, scale: 0.96 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="flex gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-colors hover:border-white/[0.15]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.product.photos[0]?.url}
                          alt={item.product.title}
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 shrink-0 rounded-xl object-cover bg-[#0A0C12] ring-1 ring-white/10"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F8F5EE]">
                                {item.product.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#A7ACBE]">
                                {item.finish}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemove(idx)}
                              aria-label={`Quitar ${item.product.title}`}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A7ACBE] transition-all hover:bg-white/[0.06] hover:text-[#F8F5EE] active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center overflow-hidden rounded-full border border-white/[0.12] bg-[#080A0F]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(idx, -1)}
                                aria-label="Restar unidad"
                                className="flex h-8 w-8 items-center justify-center text-[#B2B6C6] transition-colors hover:text-white active:scale-90"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <motion.span
                                key={item.quantity}
                                initial={{ scale: 0.78, opacity: 0.5 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 520, damping: 24 }}
                                className="w-7 text-center font-mono text-xs tabular-nums"
                              >
                                {item.quantity}
                              </motion.span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(idx, 1)}
                                aria-label="Sumar unidad"
                                className="flex h-8 w-8 items-center justify-center text-[#B2B6C6] transition-colors hover:text-white active:scale-90"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <motion.span
                              key={item.product.priceCents * item.quantity}
                              initial={{ opacity: 0.6, y: -2 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.16 }}
                              className="font-mono text-[13px] text-[#DFC086] tabular-nums"
                            >
                              {formatProductCOP(item.product.priceCents * item.quantity)}
                            </motion.span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="mt-6 space-y-4 border-t border-white/[0.08] pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] text-[#B2B6C6]">Total estimado</span>
                  <motion.span
                    key={totalFormatted}
                    initial={{ opacity: 0.6, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="font-mono text-xl text-lunar-metal tabular-nums"
                  >
                    {totalFormatted}{" "}
                    <span className="font-sans text-xs text-[#A7ACBE]">COP</span>
                  </motion.span>
                </div>
                <p className="text-xs leading-relaxed text-[#A7ACBE]">
                  Domicilio express el mismo día en Cali · Envíos nacionales asegurados. Pagos por Nequi, Daviplata o Bancolombia.
                </p>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-lunar-gold flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Finalizar pedido por WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClear}
                  className="w-full py-1.5 text-center text-[13px] text-[#A7ACBE] transition-colors hover:text-[#F8F5EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC086]"
                >
                  Vaciar selección
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
