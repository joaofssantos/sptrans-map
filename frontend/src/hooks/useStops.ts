import { useEffect, useState } from 'react';
import { buscarParadasPorLinha, Parada } from '../api/sptrans';

const cache = new Map<string, Parada[]>();

export function useStops(codigoLinha?: string) {
  const [paradas, setParadas] = useState<Parada[]>([]);

  useEffect(() => {
    if (!codigoLinha) { setParadas([]); return; }
    if (cache.has(codigoLinha)) { setParadas(cache.get(codigoLinha)!); return; }

    buscarParadasPorLinha(codigoLinha).then((data) => {
      cache.set(codigoLinha, data);
      setParadas(data);
    }).catch(() => {});
  }, [codigoLinha]);

  return paradas;
}
