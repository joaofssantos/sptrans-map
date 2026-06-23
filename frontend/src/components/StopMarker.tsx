import { useState } from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Parada, getPrevisaoPorParada } from '../api/sptrans';

const stopIcon = L.divIcon({
  className: '',
  html: `<div style="
    background:#276749;color:#fff;border-radius:50%;
    width:20px;height:20px;display:flex;align-items:center;
    justify-content:center;font-size:10px;
    box-shadow:0 1px 3px rgba(0,0,0,.5);
    border:2px solid #fff;
  ">●</div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

interface Chegada { t: string; hora: string; }
interface LinhaPrevisao {
  cl: string; lt: string; lt0: string; lt1: string;
  color: string; vs: Chegada[];
}
interface PrevisaoParada {
  np: string;
  l: LinhaPrevisao[];
}

interface Props { parada: Parada; }

export function StopMarker({ parada }: Props) {
  const [previsao, setPrevisao] = useState<PrevisaoParada | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOpen = () => {
    if (previsao) return;
    setLoading(true);
    getPrevisaoPorParada(parada.cp)
      .then((r) => setPrevisao(r.p as unknown as PrevisaoParada))
      .finally(() => setLoading(false));
  };

  return (
    <Marker position={[parada.py, parada.px]} icon={stopIcon} eventHandlers={{ popupopen: handleOpen }}>
      <Popup minWidth={240} maxHeight={320}>
        <div style={{ fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: '#1a202c' }}>
            🚏 {parada.np}
          </div>

          {loading && <div style={{ fontSize: 12, color: '#718096' }}>Buscando horários...</div>}

          {previsao && previsao.l.length === 0 && (
            <div style={{ fontSize: 12, color: '#999' }}>Sem previsões nos próximos 90 min.</div>
          )}

          {previsao?.l.map((linha) => (
            <div key={linha.cl} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span style={{
                  background: `#${linha.color}`, color: '#fff',
                  borderRadius: 4, padding: '1px 6px', fontSize: 11, fontWeight: 700,
                }}>
                  {linha.lt}
                </span>
                <span style={{ fontSize: 11, color: '#4a5568' }}>
                  {linha.lt0}{linha.lt1 ? ` → ${linha.lt1}` : ''}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {linha.vs.map((v, i) => (
                  <span key={i} style={{
                    background: i === 0 ? '#ebf8ff' : '#f7fafc',
                    border: `1px solid ${i === 0 ? '#bee3f8' : '#e2e8f0'}`,
                    borderRadius: 4, padding: '2px 8px', fontSize: 11,
                    color: i === 0 ? '#2b6cb0' : '#718096', fontWeight: i === 0 ? 700 : 400,
                  }}>
                    {v.t === '0' ? 'agora' : `${v.t} min`}
                    <span style={{ marginLeft: 3, opacity: 0.7 }}>({v.hora})</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Popup>
    </Marker>
  );
}
