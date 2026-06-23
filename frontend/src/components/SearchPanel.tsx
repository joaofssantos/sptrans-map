import { useState, useEffect, useRef } from 'react';
import { buscarLinhas, Linha } from '../api/sptrans';

export type MapMode = 'all' | 'line';

interface Props {
  mode: MapMode;
  onModeChange: (m: MapMode) => void;
  onLineSelect: (linha: Linha | null) => void;
  selectedLinha: Linha | null;
  stopCount: number;
  loading: boolean;
}

export function SearchPanel({ mode, onModeChange, onLineSelect, selectedLinha, stopCount, loading }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Linha[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (mode !== 'line' || !query.trim()) { setResults([]); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      buscarLinhas(query).then(setResults).catch(() => setResults([]));
    }, 400);
  }, [query, mode]);

  const select = (linha: Linha) => {
    onLineSelect(linha);
    setQuery(`${linha.lt} — ${linha.tp}`);
    setResults([]);
  };

  const clear = () => {
    onLineSelect(null);
    setQuery('');
    setResults([]);
  };

  const switchMode = (m: MapMode) => {
    onModeChange(m);
    clear();
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>🚌 SPTrans Tempo Real</h1>

        {/* Toggle de modo */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
          {(['all', 'line'] as MapMode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              style={{
                flex: 1, padding: '6px 0', border: 'none', borderRadius: 6,
                cursor: 'pointer', fontSize: 12, fontWeight: 600,
                background: mode === m ? '#2b6cb0' : '#edf2f7',
                color: mode === m ? '#fff' : '#4a5568',
                transition: 'all .15s',
              }}
            >
              {m === 'all' ? 'Todas as paradas' : 'Por linha'}
            </button>
          ))}
        </div>

        {mode === 'line' && (
          <>
            <input
              className="search-input"
              type="text"
              placeholder="Buscar linha (ex: 8000, Lapa...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {selectedLinha && (
              <button
                onClick={clear}
                style={{ marginTop: 8, fontSize: 12, color: '#e53e3e', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                ✕ Limpar filtro
              </button>
            )}
          </>
        )}
      </div>

      {results.length > 0 && (
        <div className="results-list">
          {results.map((l) => (
            <div key={l.cl} className="result-item" onClick={() => select(l)}>
              <div className="linha-numero">{l.lt}</div>
              <div className="linha-nome">{l.tp} → {l.ts}</div>
            </div>
          ))}
        </div>
      )}

      {results.length === 0 && mode === 'line' && selectedLinha && (
        <div className="results-list">
          <div className="result-item" style={{ cursor: 'default', background: '#f7fafc' }}>
            <div className="linha-numero">{selectedLinha.lt}</div>
            <div className="linha-nome">{selectedLinha.tp} → {selectedLinha.ts}</div>
          </div>
        </div>
      )}

      <div className="status-bar">
        {loading
          ? 'Carregando paradas...'
          : mode === 'all'
          ? <><span className="badge badge-stop">{stopCount.toLocaleString('pt-BR')}</span> paradas no mapa</>
          : selectedLinha
          ? <><span className="badge badge-stop">{stopCount}</span> paradas na rota</>
          : 'Busque uma linha para ver as paradas'}
      </div>
    </div>
  );
}
