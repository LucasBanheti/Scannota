# 🏛️ Sistema de Automação Cartorária com IA

> Plataforma inteligente que transforma qualquer documento de entrada nos textos padrões do seu cartório, automatizando processos e reduzindo o trabalho manual.

## 🎯 Visão Geral

Este sistema vai além de um simples leitor de escrituras. É uma **plataforma completa de automação documental** que utiliza Inteligência Artificial (Google Gemini) para:

- **Ler qualquer tipo de documento** (escrituras, contratos, certidões, procurações, etc.)
- **Extrair dados automaticamente** usando IA generativa
- **Gerar textos padronizados** do seu cartório
- **Armazenar modelos personalizados** que você define
- **Manter histórico completo** de todas as operações

### 💡 Conceito Principal

```
Qualquer Documento → IA Extrai Dados → Seus Templates Padrões → Texto Final
```

O sistema é **agnóstico ao tipo de entrada**: basta configurar seus templates de saída e a IA se adapta para extrair os dados necessários de qualquer documento que você fornecer.

## ✨ Funcionalidades

### 📥 Entrada Flexível
- **Múltiplos formatos:** PDFs, imagens (JPG, PNG), fotos de celular
- **Diversos documentos:** Escrituras, procurações, contratos, certidões, ofícios
- **Upload em lote:** Processe vários documentos simultaneamente
- **Análise inteligente:** IA identifica o tipo de documento e adapta a extração

### 🎨 Templates Personalizáveis
- **Crie seus próprios modelos** de textos cartorários
- **Biblioteca de templates:** Averbações, certidões, notificações, etc.
- **Campos dinâmicos:** Defina variáveis que serão preenchidas automaticamente
- **Armazenamento local:** Todos os templates ficam salvos no navegador

### 🤖 Processamento com IA
- **Google Gemini 1.5 Flash:** Modelo de última geração
- **Extração estruturada:** Dados organizados em JSON
- **Contexto jurídico:** Prompts otimizados para linguagem cartorária
- **Correção automática:** A IA normaliza datas, valores e nomes

### 💾 Gerenciamento de Dados
- **LocalStorage persistente:** Nada se perde ao fechar o navegador
- **Histórico completo:** Consulte análises anteriores
- **Busca e filtros:** Encontre rapidamente documentos processados
- **Exportação:** Baixe seus dados em JSON

## 🚀 Casos de Uso

### Para Cartórios
- ✅ Averbação de vendas e compras
- ✅ Registro de escrituras
- ✅ Emissão de certidões padronizadas
- ✅ Notificações e intimações
- ✅ Relatórios para SREI/CNJ

### Para Advogados Imobiliários
- ✅ Análise rápida de cláusulas
- ✅ Extração de valores e datas críticas
- ✅ Geração de minutas padronizadas
- ✅ Compilação de dados para due diligence

### Para Administradoras de Imóveis
- ✅ Processamento de contratos de locação
- ✅ Extração de dados de fiadores
- ✅ Geração de aditivos contratuais

## 🛠️ Tecnologias Utilizadas

```javascript
{
  "frontend": "React.js 18+",
  "styling": "Tailwind CSS",
  "icons": "Lucide React",
  "ai": "Google Gemini API (gemini-1.5-flash)",
  "storage": "LocalStorage API (persistência offline)",
  "state": "React Hooks (useState, useEffect)"
}
```

## ⚙️ Instalação

### Pré-requisitos
- Node.js v16+ e npm/yarn
- Chave de API do Google Gemini ([obtenha aqui](https://ai.google.dev/))

### Setup Rápido

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/cartorio-ai-system.git
cd cartorio-ai-system

# 2. Instale dependências
npm install

# 3. Configure a API Key
cp .env.example .env
# Edite o arquivo .env e insira sua chave:
# VITE_GEMINI_API_KEY=sua_chave_aqui

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

### Configuração da API

**Opção 1 - Variável de Ambiente (Recomendado):**
```env
# .env
VITE_GEMINI_API_KEY=AIzaSy...
```

**Opção 2 - Direto no código (apenas desenvolvimento):**
```javascript
// src/config/api.js
export const apiKey = "SUA_CHAVE_AQUI";
```

⚠️ **Segurança:** Em produção, utilize um backend proxy para não expor a chave no cliente.

## 📖 Guia de Uso

### 1️⃣ Criar Template Personalizado

```
Configurações → Templates → Novo Template
```

- Defina um nome (ex: "Averbação de Venda")
- Escreva o texto padrão usando variáveis: `{{vendedor}}`, `{{valor}}`, `{{data}}`
- Salve e o template ficará disponível automaticamente

### 2️⃣ Processar Documento

```
Análise IA → Upload → Processar
```

- Arraste o PDF/imagem do documento
- A IA extrai todos os dados relevantes
- Revise os campos identificados

### 3️⃣ Gerar Texto Final

```
Gerador → Selecionar Template → Ajustar → Copiar
```

- Escolha o template desejado
- Os campos são preenchidos automaticamente
- Edite manualmente se necessário
- Copie o texto formatado

### 4️⃣ Consultar Histórico

```
Histórico → Filtrar → Exportar
```

- Veja todos os documentos processados
- Filtre por data ou tipo
- Reprocesse ou exporte dados

## 🏗️ Arquitetura do Sistema

```
┌─────────────────┐
│  Upload Multi   │
│   (PDF/IMG)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Gemini API     │
│  Processamento  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Extração JSON  │
│  Estruturada    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  LocalStorage   │
│  Persistência   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Template       │
│  Engine         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Texto Final    │
│  Formatado      │
└─────────────────┘
```

## 🔒 Privacidade e Segurança

- ✅ **Dados locais:** Todos os documentos ficam no seu navegador
- ✅ **Sem backend próprio:** Comunicação direta com API do Google
- ✅ **Processamento temporário:** O Gemini não armazena seus arquivos
- ⚠️ **Atenção:** Revise sempre os dados extraídos antes de usar oficialmente

## 🗺️ Roadmap

- [ ] Editor de templates com sintaxe highlight
- [ ] Suporte a assinatura digital dos textos gerados
- [ ] Integração com sistemas de gestão cartorária (ARISP, etc)
- [ ] OCR avançado para documentos manuscritos
- [ ] Modo offline com modelos locais (Transformers.js)
- [ ] API REST para integração com outros sistemas
- [ ] Autenticação multi-usuário e permissões

## 🤝 Contribuindo

Contribuições são muito bem-vindas! Veja como ajudar:

1. Fork este repositório
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🙏 Agradecimentos

- Google pela API Gemini
- Comunidade React e Tailwind CSS
- Cartórios que testaram e deram feedback

---

**Desenvolvido com ❤️ para modernizar o setor cartorário brasileiro**

```
📧 Contato: seu@email.com
🌐 Website: seusite.com
```