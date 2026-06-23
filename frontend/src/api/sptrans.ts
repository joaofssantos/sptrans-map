import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export interface Linha {
  cl: number;
  lc: boolean;
  lt: string;
  tl: number;
  sl: number;
  tp: string;
  ts: string;
}

export interface Parada {
  cp: number;
  np: string;
  ed: string;
  py: number;
  px: number;
}

export interface Veiculo {
  p: string;   // prefixo
  a: boolean;  // acessível
  ta: string;  // horário da última atualização
  py: number;  // latitude
  px: number;  // longitude
}

export interface PosicaoLinha {
  c: string;
  cl: number;
  sl: number;
  lt0: string;
  lt1: string;
  qv: number;
  vs: Veiculo[];
}

export interface PosicaoResponse {
  hr: string;
  l: PosicaoLinha[];
}

export interface PrevisaoVeiculo {
  p: string;
  t: string;
  a: boolean;
  py: number;
  px: number;
}

export interface PrevisaoLinha {
  c: string;
  cl: number;
  sl: number;
  lt0: string;
  lt1: string;
  qv: number;
  vs: PrevisaoVeiculo[];
}

export interface PrevisaoParada {
  cp: number;
  np: string;
  py: number;
  px: number;
  l: PrevisaoLinha[];
}

export interface PrevisaoResponse {
  hr: string;
  p: PrevisaoParada;
}

export interface ShapeResponse {
  shapeId: string | null;
  points: [number, number][];
}

export const buscarLinhas = (q: string) =>
  api.get<Linha[]>('/linhas', { params: { q } }).then((r) => r.data);

export const buscarParadas = (q: string, all = false) =>
  api.get<Parada[]>('/paradas', { params: { q, ...(all ? { all: 'true' } : {}) } }).then((r) => r.data);

export const buscarParadasPorLinha = (codigoLinha: string | number) =>
  api.get<Parada[]>('/paradas/linha', { params: { codigoLinha } }).then((r) => r.data);

export const getPosicao = () =>
  api.get<PosicaoResponse>('/posicao').then((r) => r.data);

export const getPosicaoPorLinha = (codigoLinha: string | number) =>
  api.get<PosicaoResponse>('/posicao/linha', { params: { codigoLinha } }).then((r) => r.data);

export const getPrevisaoPorParada = (codigoParada: string | number) =>
  api.get<PrevisaoResponse>('/previsao/parada', { params: { codigoParada } }).then((r) => r.data);

export const getShape = (codigoLinha: string | number) =>
  api.get<ShapeResponse>('/shapes', { params: { codigoLinha } }).then((r) => r.data);
