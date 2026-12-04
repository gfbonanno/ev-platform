import type { Price } from "./price";

/** A heading with one emphasized part, like "Si lanzas sin saber *cuándo*." */
export type EmphasizedHeading = {
  before: string;
  emphasis: string;
  after: string;
};

export type CurriculumItem = {
  /** For example "Módulo 1" or "Semanas 1–2". */
  label: string;
  title: string;
  description: string;
};

export type Testimonial = {
  quote: string;
  author: string;
  role: string;
  /** Stars from 1 to 5. */
  rating: number;
};

/** Everything a product landing page shows. */
export type Product = {
  slug: string;
  name: string;
  badge: string;
  lead: string;
  /** null while the price is not decided. */
  price: Price | null;
  /** Text under the price, for example "pago único". */
  priceNote: string;
  audience: {
    heading: EmphasizedHeading;
    items: string[];
  };
  curriculum: CurriculumItem[];
  testimonials: Testimonial[];
  purchase: {
    includes: string[];
    guarantee: string;
  };
};
