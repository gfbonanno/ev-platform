import type { Product } from "../../domain/product";

/*
 * Content from the design. Text in [brackets] is data the business still
 * has to give: number of modules, guarantee and real reviews.
 */
export const astroMarketingEsencial: Product = {
  slug: "astro-marketing-esencial",
  name: "Astro Marketing Esencial",
  badge: "Curso online · Empieza cuando quieras",
  lead: "Aprende a leer la carta de tu marca y de tu cliente ideal para decidir mensaje, canal y momento de cada campaña, a tu ritmo.",
  price: null,
  priceNote: "pago único",
  audience: {
    heading: {
      before: "Si lanzas sin saber ",
      emphasis: "cuándo ni a quién",
      after: ", esto es para ti.",
    },
    items: [
      "Emprendedoras y marcas personales que lanzan sin un calendario claro.",
      "Equipos de marketing que buscan un ángulo diferente para su comunicación.",
      "Quien quiere entender la astrología como herramienta, no como predicción.",
    ],
  },
  curriculum: [
    {
      label: "Módulo 1",
      title: "La carta de tu marca",
      description: "Arquetipo, tono y propuesta de valor.",
    },
    {
      label: "Módulo 2",
      title: "Tu cliente ideal",
      description: "Motivaciones, objeciones y mensajes que conectan.",
    },
    {
      label: "Módulo 3",
      title: "El momento de lanzar",
      description: "Cómo leer el calendario para elegir fechas con intención.",
    },
  ],
  testimonials: [
    {
      quote: "[Reseña real: qué cambió en su negocio, en una o dos frases]",
      author: "[Nombre A.]",
      role: "Alumna del curso",
      rating: 5,
    },
    {
      quote: "[Reseña real: qué cambió en su negocio, en una o dos frases]",
      author: "[Nombre A.]",
      role: "Alumna del curso",
      rating: 5,
    },
  ],
  purchase: {
    includes: [
      "[Nº] módulos en vídeo",
      "Plantillas descargables",
      "Calendario de lanzamientos",
      "[Acceso de por vida]",
    ],
    guarantee: "Pago seguro con Stripe · [Política de garantía]",
  },
};
