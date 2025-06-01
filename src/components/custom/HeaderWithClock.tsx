"use client";

import { useEffect, useState } from "react";

export function HeaderWithClock({ className = "" }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!now) return null; // or a loading spinner

  return (
    <div className={`flex justify-between items-center m-3 ${className}`}>
      <h1 className="text-4xl">Digital Board</h1>
      <span className="text-3xl">
        {now.toLocaleString("de-AT")}
      </span>
    </div>
  );
}
