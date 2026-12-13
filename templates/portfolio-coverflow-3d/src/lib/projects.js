// Your projects. One object per card; the deck order is the array order.
// `art` drives the generated cover (see components/Art.jsx).
// Swap a cover for a real image later by adding `image: "/covers/<file>.webp"` (put files in public/covers/).
export const PROJECTS = [
  {
    slug: "harbor-app",
    title: "Harbor",
    tagline: "A booking app for a small ferry line: timetable, seats and tickets in three taps.",
    year: "2026", role: "Design + build", tags: ["Next.js", "Payments", "Mobile-first"],
    art: { kind: "waves", a: "#2f6b5b", b: "#e8e5dd" },
  },
  {
    slug: "fieldnotes",
    title: "Fieldnotes",
    tagline: "A quiet note-taking tool that turns voice memos into tidy, searchable pages.",
    year: "2026", role: "Product + front end", tags: ["React", "Search", "Audio"],
    art: { kind: "grid", a: "#b5653a", b: "#f2f0eb" },
  },
  {
    slug: "orbit-dashboard",
    title: "Orbit",
    tagline: "An operations dashboard with live charts and a 3D view of every site.",
    year: "2025", role: "Front end", tags: ["three.js", "Charts", "WebSocket"],
    art: { kind: "rings", a: "#1f4d41", b: "#d8d4ca" },
  },
  {
    slug: "pantry-shop",
    title: "Pantry",
    tagline: "An online shop for a neighbourhood grocer, built to load fast on old phones.",
    year: "2025", role: "Design + build", tags: ["E-commerce", "Static", "SEO"],
    art: { kind: "stack", a: "#34343a", b: "#e8e5dd" },
  },
  {
    slug: "tidewater-brand",
    title: "Tidewater",
    tagline: "A one-page brand site with a scroll-driven story and a small motion system.",
    year: "2024", role: "Art direction", tags: ["Motion", "Brand", "Landing page"],
    art: { kind: "sun", a: "#b5653a", b: "#fbfaf7" },
  },
];
