import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const ANALYSIS_PROMPT = `
Analise os arquivos fornecidos (que podem ser múltiplas páginas de um mesmo documento ou documentos relacionados de um registro de imóvel).
Consolide as informações de TODAS as páginas/arquivos e retorne EXATAMENTE e APENAS um JSON válido com a seguinte estrutura (sem markdown, sem \`\`\`json):
{
  "metadata": {
    "tipo": "Tipo do documento principal",
    "cartorio": "Nome do cartório/tabelionato"
  },
  "registro": {
    "livro": "Número do livro",
    "folhas": "Número das folhas",
    "dataLavratura": "Data do documento",
    "matricula": "Número da matrícula"
  },
  "transacao": {
    "valor": "Valor numérico total (ex: R$ 500.000,00)",
    "valorExtenso": "Valor por extenso",
    "formaPagamento": "Resumo da forma de pagamento",
    "dataVenda": "Data da venda"
  },
  "partes": {
    "vendedores": [{ "nome": "Nome completo", "qualificacao": "Dados completos (CPF, RG, Profissão, Estado Civil)" }],
    "compradores": [{ "nome": "Nome completo", "qualificacao": "Dados completos" }],
    "representantes": [{ "nome": "Nome", "tipo": "Procurador/Representante", "qualificacao": "Dados", "documentoProcuracao": "Dados da procuração" }]
  },
  "resumoTexto": "Crie um texto corrido, formal e bem formatado contendo um resumo completo de todos os dados extraídos, unificando as informações encontradas nas diferentes páginas."
}
Se houver conflito de informações entre páginas, priorize a data mais recente ou a página de assinatura.
Se algum campo não for encontrado, deixe como string vazia ou array vazio.
`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { files, model = 'openai' } = body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json(
        { error: 'Nenhum arquivo fornecido' },
        { status: 400 }
      );
    }

    let result;

    if (model === 'openai') {
      result = await analyzeWithOpenAI(files);
    } else if (model === 'gemini') {
      result = await analyzeWithGemini(files);
    } else {
      return NextResponse.json(
        { error: 'Modelo inválido. Use "openai" ou "gemini"' },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Erro na análise:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao processar documentos' },
      { status: 500 }
    );
  }
}

async function analyzeWithOpenAI(files: Array<{ mimeType: string; data: string }>) {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY não configurada');
  }

  const openai = new OpenAI({ apiKey });

  const content: any[] = [
    { type: 'text', text: ANALYSIS_PROMPT }
  ];

  // Add images to content
  for (const file of files) {
    if (file.mimeType.startsWith('image/')) {
      content.push({
        type: 'image_url',
        image_url: {
          url: `data:${file.mimeType};base64,${file.data}`,
          detail: 'high'
        }
      });
    }
  }

  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: content
          }
        ],
        response_format: { type: 'json_object' },
        max_tokens: 4096,
      });

      const textResponse = response.choices[0]?.message?.content;
      
      if (textResponse) {
        return JSON.parse(textResponse);
      } else {
        throw new Error('Resposta vazia da IA');
      }
    } catch (error: any) {
      console.error(`Tentativa ${attempt + 1} falhou:`, error);
      attempt++;
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
    }
  }
}

async function analyzeWithGemini(files: Array<{ mimeType: string; data: string }>) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.0-flash-exp',
    generationConfig: {
      responseMimeType: 'application/json'
    }
  });

  const parts: any[] = [
    { text: ANALYSIS_PROMPT }
  ];

  // Add files as inline data
  for (const file of files) {
    parts.push({
      inlineData: {
        mimeType: file.mimeType,
        data: file.data
      }
    });
  }

  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts }]
      });

      const response = await result.response;
      const textResponse = response.text();
      
      if (textResponse) {
        return JSON.parse(textResponse);
      } else {
        throw new Error('Resposta vazia da IA');
      }
    } catch (error: any) {
      console.error(`Tentativa ${attempt + 1} falhou:`, error);
      attempt++;
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
    }
  }
}
