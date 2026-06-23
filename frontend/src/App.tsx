import { useState } from 'react';
import { MapView } from './components/MapView';
import { SearchPanel, MapMode } from './components/SearchPanel';
import { useStops } from './hooks/useStops';
import { useAllStops } from './hooks/useAllStops';
import { Linha } from './api/sptrans';

export default function App() {
  const [mode, setMode] = useState<MapMode>('all');
  const [selectedLinha, setSelectedLinha] = useState<Linha | null>(null);

  const allParadas = useAllStops(mode === 'all');
  const lineParadas = useStops(mode === 'line' && selectedLinha ? String(selectedLinha.cl) : undefined);

  const paradas = mode === 'all' ? allParadas : lineParadas;
  const loading = mode === 'all' && allParadas.length === 0;

  return (
    <>
      <MapView
        paradas={paradas}
        clustered={mode === 'all'}
        selectedLinhaId={mode === 'line' ? selectedLinha?.cl : undefined}
        selectedLinhaColor={mode === 'line' ? (selectedLinha as any)?.color : undefined}
      />
      <SearchPanel
        mode={mode}
        onModeChange={setMode}
        onLineSelect={setSelectedLinha}
        selectedLinha={selectedLinha}
        stopCount={paradas.length}
        loading={loading}
      />
    </>
  );
}
