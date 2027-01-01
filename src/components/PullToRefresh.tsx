import { useEffect, useRef, useState } from "react";

const TRIGGER = 64; // Píxeles que hay que bajar el indicador para que al soltar se recargue.
const MAX = 96;

/**
 * Tirar hacia abajo desde arriba del todo para recargar, como en las apps del móvil. Instalada en la pantalla de
 * inicio, la web no tiene la recarga del navegador. Dentro de una ventana (role="dialog") no se activa.
 */
export function PullToRefresh({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const start = useRef<number | null>(null);
  const pullRef = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    const set = (value: number) => {
      pullRef.current = value;
      setPull(value);
    };
    const onStart = (e: TouchEvent) => {
      const inDialog = e.target instanceof Element && e.target.closest('[role="dialog"]');
      start.current = window.scrollY <= 0 && !busy.current && !inDialog ? e.touches[0].clientY : null;
    };
    const onMove = (e: TouchEvent) => {
      if (start.current === null) return;
      const dy = e.touches[0].clientY - start.current;
      // Se frena al bajar, como una goma: cuesta más cuanto más se tira.
      set(dy > 0 && window.scrollY <= 0 ? Math.min(MAX, dy * 0.5) : 0);
    };
    const onEnd = async () => {
      if (start.current === null) return;
      start.current = null;
      if (pullRef.current < TRIGGER) return set(0);
      busy.current = true;
      setRefreshing(true);
      set(TRIGGER);
      try {
        await onRefresh();
      } finally {
        busy.current = false;
        setRefreshing(false);
        set(0);
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [onRefresh]);

  if (pull === 0 && !refreshing) return null;
  const ready = pull >= TRIGGER;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center" style={{ transform: `translateY(${pull - 44}px)` }}>
      <span role="status" aria-label={refreshing ? "Recargando" : ready ? "Suelta para recargar" : "Tira para recargar"} className="flex size-11 items-center justify-center bg-white shadow-[0_2px_10px_rgba(10,10,10,0.18)]">
        <span
          className={`size-6 rounded-full border-[3px] border-[var(--ink)] border-t-transparent ${refreshing ? "animate-spin" : ""}`}
          style={refreshing ? undefined : { transform: `rotate(${pull * 4}deg)`, opacity: Math.min(1, pull / TRIGGER) }}
        />
      </span>
    </div>
  );
}
