import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Veiculo, PosicaoLinha } from '../api/sptrans';

const busIcon = L.divIcon({
  className: '',
  html: `<div style="
    background:#2b6cb0;color:#fff;border-radius:50%;
    width:28px;height:28px;display:flex;align-items:center;
    justify-content:center;font-size:14px;
    box-shadow:0 2px 4px rgba(0,0,0,.4);
    border:2px solid #fff;
  ">🚌</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

interface Props {
  veiculo: Veiculo;
  linha: PosicaoLinha;
}

export function VehicleMarker({ veiculo, linha }: Props) {
  return (
    <Marker key={veiculo.p} position={[veiculo.py, veiculo.px]} icon={busIcon}>
      <Popup>
        <div>
          <strong>{linha.lt0} → {linha.lt1}</strong>
          <div style={{ fontSize: 12, marginTop: 4, color: '#555' }}>
            Prefixo: {veiculo.p}
            {veiculo.a && <span style={{ marginLeft: 6, color: '#276749' }}>♿ Acessível</span>}
          </div>
          <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>
            Atualizado: {veiculo.ta}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
