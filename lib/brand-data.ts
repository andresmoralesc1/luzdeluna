import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export type LunarProduct = ProductItem & {
  shortCategory: "Relojería" | "Aretes & Colgantes" | "Brazaletes";
  spec: string;
  weightLabel: string;
  material: string;
  finishes: string[];
  phaseMatch: "Luna Nueva" | "Cuarto Creciente" | "Luna Llena" | "Luna Menguante";
};

export const BRAND_META: TenantMeta = {
  title: "Luz de Luna Accesorios",
  description:
    "Joyería lunar minimalista en acero quirúrgico 316L, relojería de cristal mineral y piezas ultraligeras tejidas en mostacilla checa.",
  avatarUrl: "/media/vendors/luzdeluna/avatar.webp",
  whatsappPhone: "+573169332502",
  email: "luzdeluna@gatocolectivo.com",
  ciudad: "Granada & Chipichape, Cali",
  subdomain: "luzdeluna",
  customDomain: "luzdeluna.local",
  briefAnswers: {
    instagram: "@luzdeluna",
    redes: {
      instagram: "@luzdeluna",
    },
    metodosPago: ["Nequi", "Daviplata", "Bancolombia", "Efectivo en Cali"],
  },
};

export const BRAND_PRODUCTS: LunarProduct[] = [
  {
    id: "luzdeluna-1",
    title: "Reloj Minimalista Cristal Mineral",
    priceCents: 7000000,
    slug: "reloj-minimalista-con-cristal-mineral-antirrayones",
    description:
      "Caja delgada de acero pulido, esfera limpia de lectura precisa y cristal mineral antirrayones diseñado para acompañar cada ciclo.",
    category: "Relojería",
    shortCategory: "Relojería",
    spec: "Cristal mineral · 38 mm",
    weightLabel: "Caja ultradelgada",
    material: "Acero 316L & cuero natural",
    finishes: [
      "Esfera Marfil · Cuero Café",
      "Esfera Plata · Malla Acero",
      "Esfera Ónix · Acero Oscuro",
    ],
    phaseMatch: "Luna Llena",
    photos: [
      {
        url: "/media/vendors/luzdeluna/reloj-minimalista.webp",
      },
    ],
  },
  {
    id: "luzdeluna-2",
    title: "Colgante & Aretes Luna Facetada",
    priceCents: 3200000,
    slug: "aretes-colgantes-tejidos-en-mostacilla-checa",
    description:
      "Silueta lunar con cristal tallado y tejidos ultraligeros en mostacilla checa calibrada. Herrajes hipoalergénicos que no pesan ni estiran el lóbulo.",
    category: "Aretes & Colgantes",
    shortCategory: "Aretes & Colgantes",
    spec: "Menos de 4 g · Hipoalergénico",
    weightLabel: "3.6 g por pieza",
    material: "Cristal facetado & baño oro 18k",
    finishes: [
      "Oro 18k · Zafiro Nocturno",
      "Oro 18k · Piedra Luna",
      "Plata 316L · Cristal Claro",
    ],
    phaseMatch: "Luna Nueva",
    photos: [
      {
        url: "/media/vendors/luzdeluna/aretes-mostacilla.webp",
      },
    ],
  },
  {
    id: "luzdeluna-3",
    title: "Brazalete Media Caña Acero 316L",
    priceCents: 2800000,
    slug: "brazalete-rigido-media-cana-en-acero-quirurgico-316l",
    description:
      "Línea rígida arquitectónica en acero quirúrgico 316L con dijes sutiles. Inalterable frente al agua, la humedad y el uso diario en Cali.",
    category: "Brazaletes",
    shortCategory: "Brazaletes",
    spec: "Acero 316L · Resistente al agua",
    weightLabel: "Ajuste ergonómico",
    material: "Acero quirúrgico 316L",
    finishes: [
      "Plata Pulida 316L",
      "Oro Champagne 18k",
      "Set Dual Plata & Oro",
    ],
    phaseMatch: "Cuarto Creciente",
    photos: [
      {
        url: "/media/vendors/luzdeluna/brazalete-acero.webp",
      },
    ],
  },
  {
    id: "luzdeluna-4",
    title: "Medallón Estrella Nácar",
    priceCents: 4400000,
    slug: "medallon-estrella-nacar-oro-champagne",
    description:
      "Cabujón luminoso de madreperla enmarcado en una estrella polar de ocho puntas con micro-cristales engastados y cadena fina en acero 316L.",
    category: "Aretes & Colgantes",
    shortCategory: "Aretes & Colgantes",
    spec: "Edición taller · Nácar natural",
    weightLabel: "3.9 g con cadena",
    material: "Madreperla & baño oro champagne 18k",
    finishes: [
      "Oro Champagne 18k · Nácar",
      "Plata 316L · Piedra Luna",
    ],
    phaseMatch: "Luna Llena",
    photos: [
      {
        url: "/media/orbit/pearl-medallion.webp",
      },
    ],
  },
  {
    id: "luzdeluna-5",
    title: "Pulsera Eslabones 316L & Zafiro",
    priceCents: 3800000,
    slug: "pulsera-eslabones-bimetales-zafiro-nocturno",
    description:
      "Eslabones alargados que alternan acero quirúrgico pulido y oro champagne cepillado, rematados con un punto focal de cristal zafiro nocturno.",
    category: "Brazaletes",
    shortCategory: "Brazaletes",
    spec: "Acero 316L · Bimetálica",
    weightLabel: "Cierre mosquetón 316L",
    material: "Acero 316L, baño oro 18k & cristal zafiro",
    finishes: [
      "Bimetálico 316L & Oro 18k",
      "Oro Champagne 18k",
      "Plata Quirúrgica 316L",
    ],
    phaseMatch: "Cuarto Creciente",
    photos: [
      {
        url: "/media/orbit/link-bracelet.webp",
      },
    ],
  },
  {
    id: "luzdeluna-6",
    title: "Argolla Trenzada 18k & 316L",
    priceCents: 3500000,
    slug: "argolla-trenzada-oro-champagne-acero-316l",
    description:
      "Doble torsión escultórica que entrelaza oro champagne cepillado, acero 316L y una fila continua de micro-cristales de alto brillo.",
    category: "Aretes & Colgantes",
    shortCategory: "Aretes & Colgantes",
    spec: "Menos de 4 g · Cierre click",
    weightLabel: "3.2 g el par",
    material: "Acero quirúrgico 316L & baño oro 18k",
    finishes: [
      "Bimetálico Oro & Plata 316L",
      "Oro Champagne 18k",
    ],
    phaseMatch: "Luna Menguante",
    photos: [
      {
        url: "/media/orbit/gold-hoop.webp",
      },
    ],
  },
];

/** Converts stored centavos (e.g. 7000000) to Colombian Pesos formatted string ($ 70.000). */
export function formatProductCOP(priceCents: number): string {
  const pesos = priceCents >= 1000000 ? Math.round(priceCents / 100) : priceCents;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(pesos);
}
