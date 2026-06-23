import { useEffect, useState } from 'react';
import { Polyline } from 'react-leaflet';
import { getShape } from '../api/sptrans';

interface Props {
  codigoLinha: string | number;
  color?: string;
}

export function RouteShape({ codigoLinha, color = '#2b6cb0' }: Props) {
  const [points, setPoints] = useState<[number, number][]>([]);

  useEffect(() => {
    setPoints([]);
    getShape(codigoLinha).then((r) => setPoints(r.points)).catch(() => {});
  }, [codigoLinha]);

  if (!points.length) return null;

  return <Polyline positions={points} pathOptions={{ color, weight: 4, opacity: 0.7 }} />;
}
