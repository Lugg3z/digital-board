// components/ScaledLayout.tsx
"use client";

import { useEffect, useRef } from "react";

export default function ScaledLayout({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scaleLayout = () => {
      const baseWidth = 1920;
      const baseHeight = 1080;
      const scaleX = window.innerWidth / baseWidth;
      const scaleY = window.innerHeight / baseHeight;
      const scale = Math.min(scaleX, scaleY);
      if (ref.current) {
        ref.current.style.transform = `scale(${scale})`;
        ref.current.style.transformOrigin = "top left";
      }
    };

    scaleLayout();
    window.addEventListener("resize", scaleLayout);
    return () => window.removeEventListener("resize", scaleLayout);
  }, []);

  return (
    <div className="w-screen h-screen bg-black overflow-hidden flex justify-center items-center">
      <div ref={ref} className="w-[1920px] h-[1080px]">
        {children}
      </div>
    </div>
  );
}