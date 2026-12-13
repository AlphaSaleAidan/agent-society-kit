"use client";
import { useEffect, useRef, useState } from "react";
import Art from "./Art";
import { Arrow, Chevron } from "./Icons";

// Coverflow: every card is placed by its distance `d` from the active card (fractional while dragging).
function place(d) {
  const a = Math.abs(d), s = Math.sign(d), c = Math.min(a, 1);
  return {
    transform: `translateX(${d * 58 - s * Math.max(a - 1, 0) * 24}%) translateZ(${-a * 140}px) rotateY(${-s * c * 42}deg) scale(${1 - c * 0.12})`,
    zIndex: 100 - Math.round(a * 10),
    opacity: a > 2.6 ? 0 : 1,
    filter: `brightness(${1 - c * 0.12})`,
  };
}

export default function Deck({ projects }) {
  const [active, setActive] = useState(Math.floor(projects.length / 2)); // start in the middle
  const [drag, setDrag] = useState(0); // in card widths
  const start = useRef(null);
  const moved = useRef(false);
  const last = projects.length - 1;
  const go = (i) => setActive(Math.max(0, Math.min(last, i)));

  // The hero index asks the deck to turn to a project.
  useEffect(() => {
    const onGo = (e) => setActive(Math.max(0, Math.min(last, e.detail)));
    window.addEventListener("deck:go", onGo);
    return () => window.removeEventListener("deck:go", onGo);
  }, [last]);

  const down = (e) => {
    start.current = { x: e.clientX, w: e.currentTarget.querySelector(".card").offsetWidth * 0.58 };
    moved.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    if (Math.abs(dx) > 5) moved.current = true;
    setDrag(dx / start.current.w);
  };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    go(Math.round(active - drag));
    setDrag(0);
  };
  const key = (e) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
    else return;
    e.preventDefault();
  };

  const p = projects[active];
  return (
    <>
      <div
        className={`deck ${drag ? "dragging" : ""}`}
        tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Projects"
        onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        {projects.map((x, i) => (
          <button
            key={x.slug} className="card" style={place(i - active + drag)} tabIndex={-1}
            aria-label={`${x.title}${i === active ? " (current)" : ""}`}
            onClick={() => !moved.current && go(i)}
          >
            {x.image ? <img src={x.image} alt="" draggable="false" /> : <Art {...x.art} />}
            <span className="card-cap">{x.title}</span>
          </button>
        ))}
      </div>

      <div className="deck-ui">
        <button className="deck-btn" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous project"><Chevron left /></button>
        <div className="dots">
          {projects.map((x, i) => (
            <button key={x.slug} className={i === active ? "on" : ""} onClick={() => go(i)} aria-label={`Show ${x.title}`} />
          ))}
        </div>
        <button className="deck-btn" onClick={() => go(active + 1)} disabled={active === last} aria-label="Next project"><Chevron /></button>
      </div>

      <div className="detail" aria-live="polite">
        <h3>{p.title}</h3>
        <p>{p.tagline}</p>
        <p className="facts">{p.year} · {p.role}</p>
        <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        <a className="pill pill-ghost" href={`#${p.slug}`}>Read the case study <Arrow /></a>
      </div>
    </>
  );
}
