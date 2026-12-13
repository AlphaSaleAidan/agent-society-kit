"use client";

// The hero's project index: one row per project. Picking one scrolls to the deck and turns it to that card.
export default function HeroIndex({ projects }) {
  const pick = (e, i) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("deck:go", { detail: i }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("work")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <ul className="index" aria-label="Recent projects">
      {projects.map((p, i) => (
        <li key={p.slug}>
          <a href="#work" onClick={(e) => pick(e, i)}>
            <span className="index-swatch" style={{ "--a": p.art.a, "--b": p.art.b }} aria-hidden />
            <span className="index-title">{p.title}</span>
            <span className="index-meta">{p.year}, {p.role.toLowerCase()}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
