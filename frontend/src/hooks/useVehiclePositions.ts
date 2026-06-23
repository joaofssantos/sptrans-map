import { useEffect, useState, useRef } from 'react';
import { getPosicao, getPosicaoPorLinha, PosicaoResponse } from '../api/sptrans';

const POLL_INTERVAL = 30_000;

export function useVehiclePositions(codigoLinha?: number) {
  const [data, setData] = useState<PosicaoResponse | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const fetch = () => {
      const req = codigoLinha ? getPosicaoPorLinha(codigoLinha) : getPosicao();
      req.then(setData).catch(() => {});
    };

    fetch();
    timerRef.current = setInterval(fetch, POLL_INTERVAL);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [codigoLinha]);

  return data;
}
