"use client";

import { useEffect, useRef, useState } from "react";

// Slides content in once it scrolls into view (the original does this with an animation library).
export default function Reveal({ children, from = 80, className = "", as: Tag = "div" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setSeen(true), io.disconnect()),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      data-hidden={!seen}
      style={{ transform: seen ? "none" : `translateY(${from}px)` }}
    >
      {children}
    </Tag>
  );
}
