"use client";

import type { PointerEvent, ReactNode } from "react";

const MAX_DEGREES = 10;

function tilt(event: PointerEvent<HTMLDivElement>): void {
  if (
    event.pointerType !== "mouse" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.transform = `rotateX(${(-y * MAX_DEGREES).toFixed(1)}deg) rotateY(${(x * MAX_DEGREES).toFixed(1)}deg) translateY(-4px)`;
}

function settle(event: PointerEvent<HTMLDivElement>): void {
  event.currentTarget.style.transform = "";
}

// A card that leans toward the mouse; it stays still for touch and reduced motion.
export function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      onPointerMove={tilt}
      onPointerLeave={settle}
      className={`transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}
