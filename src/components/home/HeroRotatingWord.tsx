import { useEffect, useState } from "react";
import { useReducedMotion } from "@/components/home/shared";

const INTERVAL_MS = 2800;

/**
 * Cycles through phrases in place. All phrases share one grid cell, so the
 * box is always as wide as the longest phrase and the headline never reflows.
 * Screen readers get the first phrase only.
 */
export const HeroRotatingWord = ({ words, className = "" }: { words: string[]; className?: string }) => {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);

  useEffect(() => {
    if (reduced || words.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => {
        setPrev(i);
        return (i + 1) % words.length;
      });
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reduced, words.length]);

  return (
    <span className={`hero-word-stack ${className}`}>
      <span className="sr-only">{words[0]}</span>
      {words.map((word, i) => (
        <span
          key={word}
          aria-hidden
          className={`hero-word${i === index ? " is-active" : ""}${i === prev ? " is-leaving" : ""}`}
        >
          {word}
        </span>
      ))}
    </span>
  );
};
