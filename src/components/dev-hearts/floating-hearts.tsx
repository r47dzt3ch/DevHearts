'use client';

import { Heart } from 'lucide-react';

export function FloatingHearts() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {Array.from({ length: 10 }).map((_, i) => (
        <Heart
          key={i}
          className="animate-float-heart absolute text-primary"
          style={{
            left: `${Math.random() * 100}%`,
            bottom: 0,
            animationDelay: `${Math.random() * 0.5}s`,
            transform: `scale(${Math.random() * 0.5 + 0.5})`,
            opacity: 0, // Start with opacity 0, animation will make it visible
          }}
          fill="currentColor"
        />
      ))}
    </div>
  );
}
