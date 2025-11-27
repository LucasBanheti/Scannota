export interface Template {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentMetadata {
  tipo: string;
  cartorio: string;
}

export interface RegistroData {
  livro: string;
  folhas: string;
  dataLavratura: string;
  matricula: string;
}

export interface TransacaoData {
  valor: string;
  valorExtenso: string;
  formaPagamento: string;
  dataVenda: string;
}

export interface Parte {
  nome: string;
  qualificacao: string;
}

export interface Representante extends Parte {
  tipo: string;
  documentoProcuracao: string;
}

export interface PartesData {
  vendedores: Parte[];
  compradores: Parte[];
  representantes: Representante[];
}

export interface AnalysisResult {
  metadata: DocumentMetadata;
  registro: RegistroData;
  transacao: TransacaoData;
  partes: PartesData;
  resumoTexto: string;
}

export interface GeneratorData {
  dataLavratura: string;
  livro: string;
  cidadeCartorio: string;
  tipoVendedor: string;
  vendedores: string;
  valor: string;
  dataVenda: string;
  compradores: string;
}

export type AIModel = 'openai' | 'gemini';
