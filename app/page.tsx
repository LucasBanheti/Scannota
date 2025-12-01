'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  CheckCircle,
  Loader2,
  X,
  Copy,
  Check,
  File,
  Trash2,
  PenTool,
  Search,
  AlertCircle,
  FileCheck,
  Sparkles,
  Cpu,
  LayoutTemplate,
  Plus,
  Edit,
  Save,
} from 'lucide-react';
import { fileToBase64 } from '@/lib/utils';
import { getTemplates, saveTemplate, updateTemplate, deleteTemplate } from '@/lib/templates';
import type { AnalysisResult, GeneratorData, AIModel, Template } from '@/types';

// UI Components
const Card = ({ children, className = '', ...props }: { children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

const Badge = ({ children, color = 'blue' }: { children: React.ReactNode; color?: string }) => {
  const colors: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    amber: 'bg-amber-100 text-amber-700',
    slate: 'bg-slate-100 text-slate-700',
    red: 'bg-red-100 text-red-700',
    purple: 'bg-purple-100 text-purple-700',
  };
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-medium ${colors[color] || colors.blue}`}>
      {children}
    </span>
  );
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<'analysis' | 'generator' | 'templates'>('analysis');
  const [aiModel, setAiModel] = useState<AIModel>('openai');

  // Analysis Tab States
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'processing' | 'complete' | 'error'>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generator Tab States
  const [genData, setGenData] = useState<GeneratorData>({
    dataLavratura: '',
    livro: '',
    cidadeCartorio: '',
    tipoVendedor: 'os proprietários',
    vendedores: '',
    valor: '',
    dataVenda: '',
    compradores: '',
  });
  const [generatedText, setGeneratedText] = useState('');
  const [genCopied, setGenCopied] = useState(false);

  // Template Tab States
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [templateForm, setTemplateForm] = useState({ name: '', content: '' });

  // Load templates on mount
  useEffect(() => {
    setTemplates(getTemplates());
  }, []);

  // Generate text from template
  useEffect(() => {
    let artigo = 'os';
    let sujeito = 'proprietários';

    switch (genData.tipoVendedor) {
      case 'o proprietário':
        artigo = 'o';
        sujeito = 'proprietário';
        break;
      case 'a proprietária':
        artigo = 'a';
        sujeito = 'proprietária';
        break;
      case 'os proprietários':
        artigo = 'os';
        sujeito = 'proprietários';
        break;
      case 'as proprietárias':
        artigo = 'as';
        sujeito = 'proprietárias';
        break;
    }

    const texto = `Conforme escritura publica de compra e venda, lavrada aos ${
      genData.dataLavratura || '[DATA DA LAVRATURA]'
    }, no livro ${genData.livro || '[LIVRO]'}, no serviço notarial de ${
      genData.cidadeCartorio || '[CIDADE]'
    }, procedo esta averbação para contar que ${artigo} ${sujeito} ${
      genData.vendedores || '[NOME DOS VENDEDORES]'
    }, venderam o imóvel da presente matricula pelo valor de ${
      genData.valor || '[VALOR]'
    }, aos ${genData.dataVenda || '[DATA DA VENDA]'}, para os outorgantes compradores ${
      genData.compradores || '[QUALIFICAÇÃO COMPRADORES]'
    }.`;

    setGeneratedText(texto);
  }, [genData]);

  // File Upload Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter(
      (file) => file.type.includes('image') || file.type === 'application/pdf'
    );

    if (validFiles.length !== newFiles.length) {
      alert('Apenas imagens e PDFs são permitidos.');
    }

    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles]);
      if (status === 'complete' || status === 'error') {
        setStatus('idle');
        setResult(null);
      }
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const startProcessing = async () => {
    if (files.length === 0) return;

    setStatus('processing');
    setResult(null);
    setErrorMessage('');

    try {
      const filePromises = files.map((file) => fileToBase64(file));
      const processedFiles = await Promise.all(filePromises);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: processedFiles,
          model: aiModel,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao processar');
      }

      const data = await response.json();
      setResult(data);
      setStatus('complete');

      // Pre-fill generator
      if (data) {
        setGenData({
          dataLavratura: data.registro?.dataLavratura || '',
          livro: data.registro?.livro || '',
          cidadeCartorio: data.metadata?.cartorio?.split(' - ')[0] || '',
          tipoVendedor: 'os proprietários',
          vendedores: data.partes?.vendedores?.map((v: any) => v.nome).join(', ') || '',
          valor: data.transacao?.valor || '',
          dataVenda: data.transacao?.dataVenda || '',
          compradores:
            data.partes?.compradores?.map((c: any) => `${c.nome} (${c.qualificacao})`).join(', ') ||
            '',
        });
      }
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || 'Erro ao analisar. Tente novamente.');
      setStatus('error');
    }
  };

  const copyToClipboard = () => {
    if (result?.resumoTexto) {
      navigator.clipboard.writeText(result.resumoTexto);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetApp = () => {
    setFiles([]);
    setStatus('idle');
    setResult(null);
    setErrorMessage('');
  };

  const handleGenChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setGenData((prev) => ({ ...prev, [name]: value }));
  };

  const copyGeneratedText = () => {
    navigator.clipboard.writeText(generatedText);
    setGenCopied(true);
    setTimeout(() => setGenCopied(false), 2000);
  };

  // Template Handlers
  const handleSaveTemplate = () => {
    if (!templateForm.name || !templateForm.content) {
      alert('Preencha nome e conteúdo do template');
      return;
    }

    if (isEditingTemplate && selectedTemplate) {
      updateTemplate(selectedTemplate.id, templateForm);
    } else {
      saveTemplate(templateForm);
    }

    setTemplates(getTemplates());
    setTemplateForm({ name: '', content: '' });
    setIsEditingTemplate(false);
    setSelectedTemplate(null);
  };

  const handleEditTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setTemplateForm({ name: template.name, content: template.content });
    setIsEditingTemplate(true);
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Deseja realmente excluir este template?')) {
      deleteTemplate(id);
      setTemplates(getTemplates());
      if (selectedTemplate?.id === id) {
        setSelectedTemplate(null);
        setTemplateForm({ name: '', content: '' });
        setIsEditingTemplate(false);
      }
    }
  };

  const handleNewTemplate = () => {
    setSelectedTemplate(null);
    setTemplateForm({ name: '', content: '' });
    setIsEditingTemplate(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-8 h-8 text-blue-600" />
              ImóvelScan Multi <Badge color="green">ONLINE</Badge>
            </h1>
            <p className="text-slate-500 mt-1">Análise inteligente e geração de documentos.</p>
          </div>

          {/* AI Model Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-600">Modelo de IA</label>
            <div className="flex p-1 bg-slate-200 rounded-lg">
              <button
                onClick={() => setAiModel('openai')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${
                  aiModel === 'openai'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                OpenAI
              </button>
              <button
                onClick={() => setAiModel('gemini')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${
                  aiModel === 'gemini'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Cpu className="w-4 h-4" />
                Gemini
              </button>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="flex p-1 bg-slate-200 rounded-lg">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
              activeTab === 'analysis'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Search className="w-4 h-4" />
            Análise IA
          </button>
          <button
            onClick={() => setActiveTab('generator')}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
              activeTab === 'generator'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <PenTool className="w-4 h-4" />
            Gerador de Texto
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
              activeTab === 'templates'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <LayoutTemplate className="w-4 h-4" />
            Meus Templates
          </button>
        </div>

        {/* Analysis Tab */}
        <AnimatePresence mode="wait">
          {activeTab === 'analysis' && (
            <motion.main
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 animate-fade-in"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-slate-700">Leitura de Documentos</h2>
                {status === 'complete' && (
                  <button
                    onClick={resetApp}
                    className="text-sm text-slate-500 hover:text-red-600 flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    Limpar Análise
                  </button>
                )}
              </div>

              {/* Upload Area */}
              {status !== 'processing' && status !== 'complete' && (
                <div className="space-y-4">
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50/50 scale-[1.01]'
                        : 'border-slate-300 hover:border-slate-400 bg-white'
                    }`}
                  >
                    <input
                      type="file"
                      multiple
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileSelect}
                      accept="image/png, image/jpeg, image/jpg, application/pdf"
                    />
                    <div className="flex flex-col items-center justify-center gap-3 pointer-events-none">
                      <div className={`p-3 rounded-full ${isDragging ? 'bg-blue-100' : 'bg-slate-100'}`}>
                        <Upload className={`w-8 h-8 ${isDragging ? 'text-blue-600' : 'text-slate-400'}`} />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-slate-900">Arraste arquivos aqui</p>
                        <p className="text-slate-500 text-sm">PDF, JPG e PNG</p>
                      </div>
                    </div>
                  </div>

                  {files.length > 0 && (
                    <Card className="p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                        {files.map((file, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100"
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div className="bg-white p-2 rounded border border-slate-200 text-slate-500">
                                {file.type.includes('pdf') ? (
                                  <FileText className="w-5 h-5" />
                                ) : (
                                  <File className="w-5 h-5" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-700 truncate">{file.name}</p>
                                <p className="text-xs text-slate-400">
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(idx);
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={startProcessing}
                          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm flex items-center gap-2"
                        >
                          Processar {files.length} Arquivo(s)
                        </button>
                      </div>
                    </Card>
                  )}
                </div>
              )}

              {/* Loading */}
              {status === 'processing' && (
                <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                  <Loader2 className="w-16 h-16 text-blue-600 animate-spin mb-6" />
                  <h2 className="text-2xl font-bold text-slate-800">Processando...</h2>
                </div>
              )}

              {/* Error */}
              {status === 'error' && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <p className="text-red-600 mb-4">{errorMessage}</p>
                  <button onClick={startProcessing} className="text-red-700 font-medium underline">
                    Tentar novamente
                  </button>
                </div>
              )}

              {/* Results */}
              {status === 'complete' && result && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
                  <div className="md:col-span-3">
                    <Card className="p-6 border border-blue-200 bg-blue-50/30">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-bold text-blue-800 uppercase flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Resumo IA
                        </h3>
                        <button
                          onClick={copyToClipboard}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                            copied
                              ? 'bg-green-600 text-white'
                              : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-50'
                          }`}
                        >
                          {copied ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copiado!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copiar
                            </>
                          )}
                        </button>
                      </div>
                      <textarea
                        readOnly
                        value={result.resumoTexto || ''}
                        className="w-full h-40 p-3 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none resize-none"
                      />
                    </Card>
                  </div>

                  <Card className="p-4 border-l-4 border-blue-500">
                    <p className="text-xs text-slate-500">Cartório</p>
                    <p className="font-medium">{result.metadata?.cartorio || '-'}</p>
                  </Card>

                  <Card className="p-4 border-l-4 border-green-500">
                    <p className="text-xs text-slate-500">Valor</p>
                    <p className="font-bold text-green-700 text-lg">{result.transacao?.valor || '-'}</p>
                  </Card>

                  <Card className="p-4 border-l-4 border-purple-500">
                    <p className="text-xs text-slate-500">Data</p>
                    <p className="font-medium">{result.transacao?.dataVenda || '-'}</p>
                  </Card>

                  <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <h4 className="font-semibold text-sm mb-2 text-slate-700">Vendedores</h4>
                      {result.partes?.vendedores?.map((v, i) => (
                        <div key={i} className="text-sm p-2 bg-slate-50 rounded mb-1">
                          {v.nome}
                        </div>
                      )) || <span className="text-slate-400 text-sm">Não identificado</span>}
                    </Card>
                    <Card className="p-4">
                      <h4 className="font-semibold text-sm mb-2 text-slate-700">Compradores</h4>
                      {result.partes?.compradores?.map((c, i) => (
                        <div key={i} className="text-sm p-2 bg-slate-50 rounded mb-1">
                          {c.nome}
                        </div>
                      )) || <span className="text-slate-400 text-sm">Não identificado</span>}
                    </Card>
                  </div>
                </div>
              )}
            </motion.main>
          )}

          {/* Generator Tab */}
          {activeTab === 'generator' && (
            <motion.main
              key="generator"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in"
            >
              {/* Input Form */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <LayoutTemplate className="w-5 h-5 text-blue-600" />
                    Dados para Averbação
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Preencha os campos abaixo para gerar o texto automaticamente.
                  </p>
                </div>

                <Card className="p-6 space-y-4 shadow-md border-blue-100">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Data da Lavratura
                      </label>
                      <input
                        type="text"
                        name="dataLavratura"
                        placeholder="Ex: 15 de janeiro de 2024"
                        value={genData.dataLavratura}
                        onChange={handleGenChange}
                        className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Data da Venda
                      </label>
                      <input
                        type="text"
                        name="dataVenda"
                        placeholder="Ex: 10 de janeiro de 2024"
                        value={genData.dataVenda}
                        onChange={handleGenChange}
                        className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Livro da Escritura
                      </label>
                      <input
                        type="text"
                        name="livro"
                        placeholder="Ex: 3.456"
                        value={genData.livro}
                        onChange={handleGenChange}
                        className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Cidade do Tabelionato
                      </label>
                      <input
                        type="text"
                        name="cidadeCartorio"
                        placeholder="Ex: São Paulo"
                        value={genData.cidadeCartorio}
                        onChange={handleGenChange}
                        className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Qualificação dos Vendedores
                    </label>
                    <div className="flex gap-2 mb-2">
                      <select
                        name="tipoVendedor"
                        value={genData.tipoVendedor}
                        onChange={handleGenChange}
                        className="p-2 border border-slate-300 rounded-md text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="o proprietário">O proprietário</option>
                        <option value="a proprietária">A proprietária</option>
                        <option value="os proprietários">Os proprietários</option>
                        <option value="as proprietárias">As proprietárias</option>
                      </select>
                      <input
                        type="text"
                        name="vendedores"
                        placeholder="Nomes dos vendedores..."
                        value={genData.vendedores}
                        onChange={handleGenChange}
                        className="flex-1 p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Valor do Imóvel
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-slate-400 text-sm">R$</span>
                      <input
                        type="text"
                        name="valor"
                        placeholder="0,00"
                        value={genData.valor}
                        onChange={handleGenChange}
                        className="w-full pl-8 p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Compradores (Nome e Qualificação)
                    </label>
                    <textarea
                      name="compradores"
                      placeholder="Ex: João da Silva, brasileiro, casado, empresário..."
                      value={genData.compradores}
                      onChange={handleGenChange}
                      rows={3}
                      className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                    />
                  </div>
                </Card>
              </div>

              {/* Live Preview */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-600" />
                    Texto Gerado
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Copie o texto abaixo para utilizar no registro.
                  </p>
                </div>

                <div className="sticky top-6">
                  <Card className="p-0 border-green-200 shadow-lg bg-white overflow-hidden flex flex-col h-[500px]">
                    <div className="bg-green-50 p-4 border-b border-green-100 flex justify-between items-center">
                      <span className="text-xs font-bold text-green-800 uppercase tracking-wider">
                        Visualização em Tempo Real
                      </span>
                      <button
                        onClick={copyGeneratedText}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                          genCopied
                            ? 'bg-green-600 text-white'
                            : 'bg-white text-green-700 hover:bg-green-100'
                        }`}
                      >
                        {genCopied ? (
                          <>
                            <Check className="w-3 h-3" />
                            COPIADO
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            COPIAR TEXTO
                          </>
                        )}
                      </button>
                    </div>
                    <div className="flex-1 p-6 bg-slate-50/50 overflow-y-auto">
                      <p className="text-slate-800 leading-loose text-lg font-serif whitespace-pre-wrap">
                        {generatedText}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-100 border-t border-slate-200 text-center">
                      <p className="text-xs text-slate-400">Modelo: Averbação de Venda</p>
                    </div>
                  </Card>
                </div>
              </div>
            </motion.main>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <motion.main
              key="templates"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in"
            >
              {/* Template List */}
              <div className="lg:col-span-1 space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-slate-700">Meus Templates</h2>
                  <button
                    onClick={handleNewTemplate}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Novo
                  </button>
                </div>

                <div className="space-y-2">
                  {templates.length === 0 ? (
                    <Card className="p-6 text-center">
                      <LayoutTemplate className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 text-sm">Nenhum template salvo</p>
                      <p className="text-slate-400 text-xs mt-1">
                        Crie seu primeiro template clicando em "Novo"
                      </p>
                    </Card>
                  ) : (
                    templates.map((template) => (
                      <Card
                        key={template.id}
                        className={`p-4 cursor-pointer transition-all ${
                          selectedTemplate?.id === template.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'hover:border-slate-300'
                        }`}
                        onClick={() => {
                          setSelectedTemplate(template);
                          setTemplateForm({ name: template.name, content: template.content });
                          setIsEditingTemplate(false);
                        }}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-800">{template.name}</h3>
                            <p className="text-xs text-slate-400 mt-1">
                              {new Date(template.updatedAt).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditTemplate(template);
                              }}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTemplate(template.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>

              {/* Template Editor */}
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-lg font-semibold text-slate-700">
                  {isEditingTemplate ? 'Editar Template' : selectedTemplate ? 'Visualizar Template' : 'Novo Template'}
                </h2>

                <Card className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">
                      Nome do Template
                    </label>
                    <input
                      type="text"
                      value={templateForm.name}
                      onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                      placeholder="Ex: Averbação de Venda Padrão"
                      className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      disabled={selectedTemplate !== null && !isEditingTemplate}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">
                      Conteúdo do Template
                    </label>
                    <textarea
                      value={templateForm.content}
                      onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
                      placeholder="Digite o texto do template aqui. Use variáveis como {{vendedor}}, {{valor}}, etc."
                      rows={15}
                      className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none font-mono"
                      disabled={selectedTemplate !== null && !isEditingTemplate}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    {(isEditingTemplate || !selectedTemplate) && (
                      <>
                        <button
                          onClick={() => {
                            setTemplateForm({ name: '', content: '' });
                            setIsEditingTemplate(false);
                            setSelectedTemplate(null);
                          }}
                          className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleSaveTemplate}
                          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          Salvar Template
                        </button>
                      </>
                    )}
                  </div>
                </Card>

                {selectedTemplate && !isEditingTemplate && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>Dica:</strong> Clique em "Editar" para modificar este template ou em "Novo"
                      para criar um template diferente.
                    </p>
                  </div>
                )}
              </div>
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
