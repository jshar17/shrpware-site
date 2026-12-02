"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./hooks";

/** One split-flap tile. When its character changes, the top leaf falls and the new bottom leaf lands. */
function Flap({ char, reduced }: { char: string; reduced: boolean }) {
  const [settled, setSettled] = useState(char);
  const [from, setFrom] = useState<string | null>(null);

  // Adjust state while rendering when the character changes (React's recommended
  // pattern for state derived from a previous prop).
  if (char !== settled) {
    setSettled(char);
    setFrom(reduced ? null : settled);
  }

  const shownBelow = from ?? char;
  return (
    <span className="flap">
      <span className="flap-leaf flap-top"><span>{char}</span></span>
      <span className="flap-leaf flap-bottom"><span>{shownBelow}</span></span>
      {from !== null && (
        <>
          <span key={`t-${from}-${char}`} className="flap-leaf flap-top flap-falling"><span>{from}</span></span>
          <span
            key={`b-${from}-${char}`}
            className="flap-leaf flap-bottom flap-landing"
            onAnimationEnd={() => setFrom(null)}
          >
            <span>{char}</span>
          </span>
        </>
      )}
    </span>
  );
}

export type BoardGroup = { value: string; unit: string };

/**
 * The departure board. On first show the characters arrive one after another
 * (the page's one big moment); after that only changed tiles flip.
 */
export function DepartureBoard({ label, groups }: { label: string; groups: BoardGroup[] }) {
  const reduced = useReducedMotion();
  const words = label.toUpperCase().split(/\s+/).filter(Boolean);
  const total = words.reduce((n, w) => n + w.length, 0) + groups.reduce((n, g) => n + g.value.length, 0);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (reduced || revealed >= total) return;
    const timer = setTimeout(() => setRevealed((n) => n + 1), 45);
    return () => clearTimeout(timer);
  }, [reduced, revealed, total]);

  const shown = reduced ? Number.POSITIVE_INFINITY : revealed;
  let index = 0;
  const next = (char: string) => (index++ < shown ? char : " ");

  return (
    <div className="board" aria-hidden="true">
      <div className="board-label">
        {words.map((word, w) => (
          <span className="board-word" key={`${w}-${word}`}>
            {[...word].map((char, c) => (
              <Flap key={c} char={next(char)} reduced={reduced} />
            ))}
          </span>
        ))}
      </div>
      <div className="board-digits">
        {groups.map((group) => (
          <div className="board-group" key={group.unit}>
            <span className="board-tiles">
              {[...group.value].map((char, c) => (
                <Flap key={c} char={next(char)} reduced={reduced} />
              ))}
            </span>
            <span className="board-unit">{group.unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The board's quiet twin for the gate: a fixed word, no countdown. */
export function GateBoard({ word }: { word: string }) {
  const reduced = useReducedMotion();
  return (
    <div className="board board-gate" aria-hidden="true">
      <div className="board-label">
        {word.toUpperCase().split(/\s+/).map((part, w) => (
          <span className="board-word" key={`${w}-${part}`}>
            {[...part].map((char, c) => (
              <Flap key={c} char={char} reduced={reduced} />
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
