/* =====================================================================
   EDIT HERE — all business details live in this one file.
   Leave a contact value as "" to hide it on the site.
   Never put prices here: this repository is public.
   ===================================================================== */

export const SITE = {
  brand: "KHUNTEE",
  tagline: "Thai sweet tamarind",
  /** Google Apps Script Web App URL (ends in /exec). See README-TH.md. Empty = preview mode, nothing is saved. */
  formEndpoint: "",
  contact: {
    email: "",          // e.g. "sales@yourcompany.com"
    whatsapp: "",       // with country code, digits only, e.g. "66812345678"
    snapchat: "",       // username without @
    line: "",           // LINE ID
  },
  /** Origin shown in the Origin section. Please confirm with the supplier. */
  origin: { place: "Phetchabun, Thailand", coords: "16.4° N, 101.2° E" },
  catalogueUrl: "catalogue/ultra-real-life-catalogue-2027.pdf",
};

export const NAV = [
  { id: "product", label: "Product" },
  { id: "quality", label: "Quality" },
  { id: "export", label: "Export" },
  { id: "contact", label: "Contact" },
];

/** Grades offered for the tamarind. Both ship in the same carton and container format. */
export const GRADES = [
  { id: "B", label: "Size B", note: "Small pods" },
  { id: "A", label: "Size A", note: "" },
] as const;

/** Container format, same for Size A and Size B. */
export const SPEC = {
  product: "Khuntee Sweet Tamarind",
  cartonKg: 13,
  cartonsPerContainer: 1370,
  kgPerContainer: 17810,
  container: "40ft reefer",
  minimumOrder: 1,
};

/** Product range. Tamarind is the lead product; add rice here when it is ready to sell. */
export const PRODUCTS = [
  { id: "tamarind", name: "Khuntee Sweet Tamarind", status: "available" as const },
  { id: "rice", name: "Thai Rice", status: "coming" as const },
];

export const MARKETS = [
  { id: "me", name: "Middle East", line: "One of our main markets.", ports: "e.g. Jebel Ali, Dammam, Hamad" },
  { id: "as", name: "Asia", line: "One of our main markets.", ports: "e.g. Nhava Sheva, Port Klang, Shanghai" },
  { id: "eu", name: "Europe", line: "We have shipped here before.", ports: "e.g. Rotterdam, Hamburg, Antwerp" },
] as const;

export type MarketId = (typeof MARKETS)[number]["id"];
