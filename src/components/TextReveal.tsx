import React, { useEffect, useRef, useState } from 'react';
import { cn } from "@/lib/utils";

interface TextRevealProps {
    text: string;
    className?: string;
    wordClassName?: string;
    delay?: number; // Base delay in ms
    stagger?: number; // Delay between words in ms
    threshold?: number; // Intersection threshold
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
    highlightWords?: string[];
    highlightClassName?: string;
}

/* Word by word: each word fades up from blurred to sharp with a small rise.
   No clipping mask, so there is no hard reveal edge; no bounce or scale pop.
   Fast start, long soft landing (ease-out expo). */
export const TextReveal = ({
    text,
    className,
    wordClassName,
    delay = 0,
    stagger = 70,
    threshold = 0.1,
    as: Component = 'span',
    highlightWords,
    highlightClassName
}: TextRevealProps) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setIsVisible(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            {
                threshold,
                rootMargin: "0px 0px -50px 0px"
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, [threshold]);

    const words = text.split(" ");

    return (
        <Component
            ref={ref as React.RefObject<never>}
            className={cn("block", className)}
            aria-label={text}
        >
            {words.map((word, i) => (
                <span
                    key={`${word}-${i}`}
                    aria-hidden
                    className={cn(
                        "word-rise inline-block mr-[0.25em] last:mr-0",
                        isVisible && "is-in",
                        wordClassName,
                        highlightWords?.includes(word.replace(/[^a-zA-Z0-9+]/g, '')) && highlightClassName
                    )}
                    style={{ transitionDelay: `${delay + (i * stagger)}ms` }}
                >
                    {word}
                </span>
            ))}
        </Component>
    );
};

export default TextReveal;
