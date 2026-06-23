import { MapContainer, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { Parada } from '../api/sptrans';
import { StopMarker } from './StopMarker';
import { RouteShape } from './RouteShape';

import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
L.Icon.Default.mergeOptions({ iconUrl, shadowUrl, iconRetinaUrl: iconUrl });

const SP_CENTER: [number, number] = [-23.5505, -46.6333];

// Tamanho e cor escalam com a quantidade de paradas agrupadas
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function clusterIcon(cluster: any) {
  const count = cluster.getChildCount();
  const size = count < 10 ? 32 : count < 50 ? 40 : count < 200 ? 48 : 56;
  const bg = count < 10 ? '#276749' : count < 50 ? '#2b6cb0' : count < 200 ? '#6b46c1' : '#c05621';

  return L.divIcon({
    html: `<div style="
      width:${size}px;height:${size}px;
      background:${bg};
      color:#fff;
      border-radius:50%;
      border:3px solid rgba(255,255,255,0.85);
      box-shadow:0 2px 8px rgba(0,0,0,0.35);
      display:flex;align-items:center;justify-content:center;
      font-size:${count < 100 ? 13 : 11}px;font-weight:700;
      font-family:system-ui,sans-serif;
    ">${count}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

interface Props {
  paradas: Parada[];
  clustered?: boolean;
  selectedLinhaId?: string | number;
  selectedLinhaColor?: string;
}

export function MapView({ paradas, clustered, selectedLinhaId, selectedLinhaColor }: Props) {
  const markers = paradas.map((p) => <StopMarker key={p.cp} parada={p} />);

  return (
    <MapContainer center={SP_CENTER} zoom={13} className="map-container">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {selectedLinhaId && (
        <RouteShape
          codigoLinha={selectedLinhaId}
          color={selectedLinhaColor ? `#${selectedLinhaColor}` : '#2b6cb0'}
        />
      )}

      {clustered
        ? (
          <MarkerClusterGroup chunkedLoading iconCreateFunction={clusterIcon}>
            {markers}
          </MarkerClusterGroup>
        )
        : markers}
    </MapContainer>
  );
}
