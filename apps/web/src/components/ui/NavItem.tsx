export type NavbarProps = {
  menus?: NavMenu[];
  onLanguageClick?: () => void;
};

// tipos de datos agregados por mí (Macarena) para mejorar la legibilidad y el mantenimiento del código
export type NavItem = {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
};

export type NavMenu = {
  id: string;
  label: string;
  href?: string; // enlace simple para el item del menú
  columns?: NavItem[][]; // cada array es una columna de items
};

export type Translator = (key: string) => string;

export const MENU = (t: Translator): NavMenu[] => [
  {
    id: "universo",
    label: t("universe"),
    columns: [
      [
        { label: t("origin"), href: "/universo/origen" },
        { label: t("structures"), href: "/universo/estructuras" },
        {
          label: t("solarSystem"),
          children: [
            { label: t("planets"), href: "/universo/sistema-solar/planetas" },
            { label: t("moons"), href: "/universo/sistema-solar/lunas" },
          ],
        },
      ],
      [
        { label: t("constellations"), href: "/noticias" },
        {
          label: t("greatMinds"),
          children: [
            { label: t("astronomy"), href: "/noticias" },
            { label: t("aerospace"), href: "/noticias" },
            { label: t("technology"), href: "/noticias" },
            { label: t("astronauts"), href: "/noticias" },
          ],
        },
        { label: t("argentinaInSpace"), href: "/noticias" },
      ],
    ],
  },
  {
    id: "quienes",
    label: t("about"),
    columns: [
      [
        { label: t("about"), href: "/noticias" },
        { label: "Nuestro equipo", href: "/noticias" },
      ],
      [
        {
          label: t("joinJEO"),
          children: [
            { label: t("applicationForm"), href: "/noticias" },
            { label: t("frequentlyAskedQuestions"), href: "/noticias" },
          ],
        },
        {
          label: t("collaborateWithUs"),
          children: [
            { label: t("impactSummary"), href: "/noticias" },
            { label: t("allies"), href: "/noticias" },
          ],
        },
      ],
    ],
  },
  {
    id: "multimedia",
    label: t("multimedia"),
    columns: [
      [
        { label: t("spaceNews"), href: "/noticias" },
        { label: t("subscribe"), href: "/noticias" },
        { label: t("fragmentsOfMemory"), href: "/noticias" },
      ],
    ],
  },
  {
    id: "contacto",
    label: t("contact"),
    href: "/contacto",
  },
];
