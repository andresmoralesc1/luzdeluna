import type { TenantMeta } from "@/components/tenant-layout";
import type { ProductItem } from "@/components/client-interactions";

export const BRAND_META: TenantMeta = {
  "title": "Luz de Luna Accesorios",
  "description": "Brazaletes acero quirúrgico 316L, relojes cristal mineral y aretes checos",
  "avatarUrl": "/media/vendors/luzdeluna/avatar.webp",
  "whatsappPhone": "+573169332502",
  "email": "luzdeluna@gatocolectivo.com",
  "ciudad": "Granada & Chipichape, Cali",
  "subdomain": "luzdeluna",
  "customDomain": "luzdeluna.local",
  "briefAnswers": {
    "instagram": "@luzdeluna"
  }
};

export const BRAND_PRODUCTS: ProductItem[] = [
  {
    "id": "luzdeluna-1",
    "title": "Reloj Minimalista con Cristal Mineral Antirrayones",
    "priceCents": 7000000,
    "slug": "reloj-minimalista-con-cristal-mineral-antirrayones",
    "description": "Reloj Minimalista con Cristal Mineral Antirrayones — $70.000 COP",
    "category": "Acero 316L, Relojería & Mostacilla Checa",
    "photos": [
      {
        "url": "/media/vendors/luzdeluna/aretes-mostacilla.webp"
      }
    ]
  },
  {
    "id": "luzdeluna-2",
    "title": "Aretes Colgantes Tejidos en Mostacilla Checa",
    "priceCents": 3200000,
    "slug": "aretes-colgantes-tejidos-en-mostacilla-checa",
    "description": "Aretes Colgantes Tejidos en Mostacilla Checa — $32.000 COP",
    "category": "Acero 316L, Relojería & Mostacilla Checa",
    "photos": [
      {
        "url": "/media/vendors/luzdeluna/brazalete-acero.webp"
      }
    ]
  },
  {
    "id": "luzdeluna-3",
    "title": "Brazalete Rígido Media Caña en Acero Quirúrgico 316L",
    "priceCents": 2800000,
    "slug": "brazalete-rigido-media-cana-en-acero-quirurgico-316l",
    "description": "Brazalete Rígido Media Caña en Acero Quirúrgico 316L — $28.000 COP",
    "category": "Acero 316L, Relojería & Mostacilla Checa",
    "photos": [
      {
        "url": "/media/vendors/luzdeluna/reloj-minimalista.webp"
      }
    ]
  }
];
