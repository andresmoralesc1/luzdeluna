'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Moon,
  Sparkles,
  Compass,
  Heart,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Feather,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatCOP } from '@/lib/utils';
import {
  TenantShell,
  whatsappLinkFor,
  type TenantMeta,
} from './tenant-layout';
import { type ProductItem } from './client-interactions';

interface LuzDeLunaBespokeHomeProps {
  meta: TenantMeta;
  products?: ProductItem[];
}

const LUNAR_PHASES = [
  {
    phase: 'Luna Nueva',
    energy: 'Siembra de Intenciones & Claridad',
    mineral: 'Piedra Luna Blanca & Cristal Tornasol',
    desc: 'Un nuevo ciclo para enfocar tus metas personales con ligereza y calma.',
  },
  {
    phase: 'Cuarto Creciente',
    energy: 'Impulso Creativo & Vitalidad',
    mineral: 'Citrino & Mostacilla Dorada Brillante',
    desc: 'Aporta dinamismo y confianza para proyectos en desarrollo.',
  },
  {
    phase: 'Luna Llena',
    energy: 'Plenitud, Gratitud & Magnetismo',
    mineral: 'Cuarzo Hialino & Mostacilla Nácar',
    desc: 'Máxima luminosidad. El talismán perfecto para noches de encuentro y celebración.',
  },
  {
    phase: 'Luna Menguante',
    energy: 'Protección, Arraigo & Soltar',
    mineral: 'Ónix Mate & Acero Oscuro',
    desc: 'Cierra ciclos con serenidad y protege tu energía personal.',
  },
];

export function LuzDeLunaBespokeHome({ meta, products = [] }: LuzDeLunaBespokeHomeProps) {
  const [selectedPhase, setSelectedPhase] = useState(LUNAR_PHASES[0]);
  const basePath = meta.customDomain ? '' : `/${meta.subdomain}`;

  const ctaWaUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola Luz de Luna! Vi tu joyería celestial en El Gato Colectivo. Quisiera consultar sobre piezas inspiradas en ${selectedPhase.phase}.`,
  });

  return (
    <TenantShell meta={meta} currentPath={basePath || '/'}>
      {/* 1. LUNAR HOROLOGY HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#090D18] via-[#111728] to-[#0A0D15] text-stone-100 pt-20 pb-24 sm:pt-28 sm:pb-32 border-b border-indigo-900/50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(99,102,241,0.2),rgba(255,255,255,0))]" />

        <div className="container relative z-10 max-w-5xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/70 border border-indigo-500/30 text-indigo-300 text-xs font-mono uppercase tracking-widest mb-6">
            <Moon className="h-3.5 w-3.5 text-indigo-400" />
            <span>Santiago de Cali · Joyería Textil Lunar & Mostacilla Calibrada</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Joyas celestiales tan ligeras que{' '}
            <span className="italic font-normal bg-gradient-to-r from-indigo-200 via-sky-200 to-amber-100 bg-clip-text text-transparent">
              parecen flotar.
            </span>
          </h1>

          <p className="mt-6 text-sm sm:text-base text-indigo-200/80 max-w-2xl mx-auto leading-relaxed">
            Inspiradas en las fases lunares y la orfebrería textil. Tejemos aretes en mostacilla calibrada de menos de 4 gramos para que disfrutes de piezas largas y llamativas con absoluta comodidad.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-full min-h-[46px] px-7 text-xs font-bold gap-2 shadow-[0_0_25px_rgba(99,102,241,0.35)]"
            >
              <a href={ctaWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                <span>Conversar por WhatsApp</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-indigo-500/30 bg-indigo-950/30 text-indigo-200 hover:bg-indigo-900/40 rounded-full min-h-[46px] px-6 text-xs font-semibold"
            >
              <Link href="#fases">Fases lunares & joyas</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. MOON PHASES GUIDE */}
      <section id="fases" className="py-16 sm:py-24 bg-[#0A0D15] text-stone-100 border-b border-indigo-900/40">
        <div className="container max-w-5xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono tracking-widest uppercase text-indigo-400 font-semibold block mb-2">
              Simbología Lunar
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Sincroniza tus Accesorios con el Ciclo
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-stone-400 leading-relaxed">
              Cada fase despierta una energía distinta. Elige la luna que resuena contigo en este momento:
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LUNAR_PHASES.map((phase) => {
              const isSelected = selectedPhase.phase === phase.phase;
              return (
                <div
                  key={phase.phase}
                  onClick={() => setSelectedPhase(phase)}
                  className={cn(
                    'cursor-pointer rounded-3xl p-6 border transition-all flex flex-col justify-between text-left',
                    isSelected
                      ? 'border-indigo-400 bg-indigo-950/60 shadow-xl shadow-indigo-950/50 ring-1 ring-indigo-400/50'
                      : 'border-indigo-950/60 bg-stone-950/40 hover:border-indigo-800'
                  )}
                >
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400 font-bold block mb-2">
                      {phase.phase}
                    </span>
                    <h3 className="font-display text-base font-bold text-white mb-2">
                      {phase.energy}
                    </h3>
                    <p className="text-xs text-indigo-200/80 mb-3">
                      Piedra: {phase.mineral}
                    </p>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      {phase.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SHOWCASE */}
      <section id="catalogo" className="py-16 sm:py-24 bg-[#080B12] text-stone-100 border-b border-indigo-900/40">
        <div className="container max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono tracking-widest uppercase text-indigo-400 font-semibold block mb-1">
                Catálogo Luz de Luna
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                Aretes Ultraligeros & Brazaletes
              </h2>
              <p className="text-xs sm:text-sm text-stone-400 mt-1">
                Herrajes antialérgicos con base de plata o acero que cuidan el lóbulo de tu oreja.
              </p>
            </div>
            <Link
              href={`${basePath}/catalogo`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition-colors"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 6).map((prod) => {
              const photo = prod.photos?.[0]?.url || meta.avatarUrl || '/media/vendors/luzdeluna/aretes-mostacilla.webp';
              const prodWaUrl = whatsappLinkFor(meta, {
                customMessage: `¡Hola Luz de Luna! Me interesa consultar la pieza "${prod.title}".`,
              });

              return (
                <div
                  key={prod.id}
                  className="rounded-3xl border border-indigo-950/60 bg-stone-950/50 overflow-hidden shadow-lg hover:border-indigo-600/50 transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-square overflow-hidden bg-stone-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={prod.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-stone-950/90 border border-indigo-500/30 text-indigo-200 text-[11px] font-mono px-2.5 py-1 rounded-full">
                      Menos de 4 gramos
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <h3 className="font-display font-bold text-base text-white">
                          {prod.title}
                        </h3>
                        <span className="font-mono font-bold text-sm text-indigo-300 shrink-0">
                          {formatCOP(prod.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                        {prod.description || 'Joyería textil tejida en mostacilla calibrada y herrajes hipoalergénicos.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-stone-800">
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold min-h-[40px] gap-1.5"
                      >
                        <a href={prodWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Pedir por WhatsApp</span>
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ULTRALIGHTWEIGHT PLEDGE */}
      <section className="py-16 sm:py-20 bg-[#0E121E] text-stone-100 border-b border-indigo-900/50">
        <div className="container max-w-4xl px-4 sm:px-6 text-center">
          <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center mx-auto mb-4">
            <Feather className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Promesa de Ultraligereza: Olvídate del dolor de orejas
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-stone-300 max-w-xl mx-auto leading-relaxed">
            A diferencia de la joyería metálica pesada que estira el lóbulo, nuestras creaciones en mostacilla calibrada pesan menos de una moneda. Puedes usarlos durante todo el día en Cali con total libertad y movimiento.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-full min-h-[44px] px-6 text-xs font-bold gap-2"
            >
              <a
                href={
                  whatsappLinkFor(meta, {
                    customMessage: '¡Hola Luz de Luna! Quisiera pedir unos aretes ultraligeros en colores personalizados.',
                  }) || '#'
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Encargar colores a tu medida</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-indigo-700 bg-indigo-950/40 text-indigo-200 hover:bg-indigo-900/40 rounded-full min-h-[44px] px-6 text-xs"
            >
              <Link href={`${basePath}/contacto`}>Canales de contacto</Link>
            </Button>
          </div>
        </div>
      </section>
    </TenantShell>
  );
}
