import { useEffect, useState } from 'react';
import { buscarParadas, Parada } from '../api/sptrans';

let cached: Parada[] | null = null;

export function useAllStops(enabled: boolean) {
  const [paradas, setParadas] = useState<Parada[]>(cached ?? []);

  useEffect(() => {
    if (!enabled) return;
    if (cached) { setParadas(cached); return; }
    buscarParadas('', true).then((data) => {
      cached = data;
      setParadas(data);
    }).catch(() => {});
  }, [enabled]);

  return paradas;
}
