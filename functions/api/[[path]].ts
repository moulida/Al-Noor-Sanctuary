import {
  QURAN_RECITERS,
  SURAH_LIST,
  FALLBACK_FATIHAH_AYAHS,
} from '../../src/data/islamicData';

interface CloudflareEnv {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const GEMINI_BASE_V1 = 'https://generativelanguage.googleapis.com/v1';
const GEMINI_BASE_V1BETA = 'https://generativelanguage.googleapis.com/v1beta';

function jsonResponse(data: unknown, status: number = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function uint8ToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Pure Web-Standard multi-page PDF 1.4 builder for Cloudflare Workers/Pages runtime
function buildMinimalPdf(title: string, sections: Array<{ heading: string; lines: string[] }>): Uint8Array {
  const encoder = new TextEncoder();
  const pageContents: string[] = [];
  let currentOps: string[] = [];
  let y = 760;

  const pushLine = (text: string, size: number, bold: boolean = false) => {
    if (y < 60) {
      pageContents.push(currentOps.join('\n'));
      currentOps = [];
      y = 760;
    }
    const fontKey = bold ? '/F2' : '/F1';
    currentOps.push(`BT ${fontKey} ${size} Tf 50 ${y} Td (${escapePdfText(text)}) Tj ET`);
    y -= size + 6;
  };

  pushLine('AL-NOOR SANCTUARY - SACRED TEXT EDITION', 9, true);
  pushLine(title, 16, true);
  y -= 8;

  for (const sec of sections) {
    pushLine(sec.heading, 12, true);
    for (const rawLine of sec.lines) {
      for (const wrapped of wrapLines(rawLine, 86)) {
        pushLine(wrapped, 10, false);
      }
    }
    y -= 8;
  }

  if (currentOps.length > 0) {
    pageContents.push(currentOps.join('\n'));
  }

  const objects: string[] = [];
  const pageObjectIds: number[] = [];
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
  objects.push('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj');
  objects.push(''); // placeholder for Pages object 2
  objects.push('3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj');
  objects.push('4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj');

  let nextId = 5;
  for (const streamBody of pageContents) {
    const contentId = nextId++;
    const pageId = nextId++;
    const byteLen = encoder.encode(streamBody).length;
    objects.push(
      `${contentId} 0 obj << /Length ${byteLen} >> stream\n${streamBody}\nendstream endobj`
    );
    objects.push(
      `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >> endobj`
    );
    pageObjectIds.push(pageId);
  }

  objects[1] = `2 0 obj << /Type /Pages /Kids [${pageObjectIds
    .map((id) => `${id} 0 R`)
    .join(' ')}] /Count ${pageObjectIds.length} >> endobj`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj + '\n';
  }
  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return encoder.encode(pdf);
}

async function fetchSurahEdge(surahNumber: number) {
  const meta = SURAH_LIST.find((s) => s.number === surahNumber) ?? SURAH_LIST[0];
  try {
    const resp = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.sahih,en.transliteration`
    );
    if (resp.ok) {
      const json = (await resp.json()) as {
        data?: Array<{
          number: number;
          name: string;
          englishName: string;
          englishNameTranslation: string;
          revelationType: string;
          numberOfAyahs: number;
          ayahs: Array<{ numberInSurah: number; text: string }>;
        }>;
      };
      if (json.data && json.data.length >= 3) {
        const [uthmani, english, translit] = json.data;
        return {
          number: uthmani.number,
          arabicName: uthmani.name || meta.arabicName,
          englishName: uthmani.englishName || meta.englishName,
          englishTranslation: uthmani.englishNameTranslation || meta.englishTranslation,
          revelationType: uthmani.revelationType || meta.revelationType,
          numberOfAyahs: uthmani.numberOfAyahs || meta.ayahCount,
          ayahs: uthmani.ayahs.map((a, idx) => ({
            numberInSurah: a.numberInSurah,
            arabic: a.text,
            english: english.ayahs[idx]?.text ?? '',
            transliteration: translit.ayahs[idx]?.text ?? '',
          })),
        };
      }
    }
  } catch {
    // Fallback below
  }

  if (surahNumber === 1) {
    return {
      number: 1,
      arabicName: meta.arabicName,
      englishName: meta.englishName,
      englishTranslation: meta.englishTranslation,
      revelationType: meta.revelationType,
      numberOfAyahs: 7,
      ayahs: FALLBACK_FATIHAH_AYAHS,
    };
  }
  throw new Error('Unable to load Surah text from upstream Quran API.');
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // 0. Health check
  if (pathname === '/api/health') {
    return jsonResponse({
      ok: true,
      runtime: 'cloudflare-pages',
      service: 'Al-Noor Sanctuary',
      aiConfigured: Boolean(env.GEMINI_API_KEY),
    });
  }

  // 1. Surah Data
  const surahMatch = pathname.match(/^\/api\/quran\/surah\/(\d+)$/);
  if (method === 'GET' && surahMatch) {
    const num = Number(surahMatch[1]);
    if (!Number.isInteger(num) || num < 1 || num > 114) {
      return jsonResponse({ error: 'Surah number must be between 1 and 114.' }, 400);
    }
    try {
      const data = await fetchSurahEdge(num);
      return jsonResponse(data);
    } catch (err) {
      return jsonResponse(
        { error: err instanceof Error ? err.message : 'Unable to fetch Surah.' },
        502
      );
    }
  }

  // 2. Full Surah Audio Proxy
  const streamMatch = pathname.match(/^\/api\/audio\/stream\/([^/]+)\/(\d+)$/);
  if (method === 'GET' && streamMatch) {
    const reciter = QURAN_RECITERS.find((r) => r.id === streamMatch[1]);
    const num = Number(streamMatch[2]);
    if (!reciter || !Number.isInteger(num) || num < 1 || num > 114) {
      return jsonResponse({ error: 'Invalid reciter or Surah number.' }, 400);
    }
    const remoteUrl = `${reciter.baseUrl}/${String(num).padStart(3, '0')}.mp3`;
    const forwardHeaders: Record<string, string> = {};
    const range = request.headers.get('Range');
    if (range) forwardHeaders['Range'] = range;
    return fetch(remoteUrl, { headers: forwardHeaders });
  }

  // 3. Ayah Qari Audio Proxy
  const ayahMatch = pathname.match(/^\/api\/audio\/ayah\/([^/]+)\/(\d+)\/(\d+)$/);
  if (method === 'GET' && ayahMatch) {
    const reciter = QURAN_RECITERS.find((r) => r.id === ayahMatch[1]);
    const sNum = Number(ayahMatch[2]);
    const aNum = Number(ayahMatch[3]);
    if (
      !reciter ||
      !Number.isInteger(sNum) ||
      sNum < 1 ||
      sNum > 114 ||
      !Number.isInteger(aNum) ||
      aNum < 1 ||
      aNum > 286
    ) {
      return jsonResponse({ error: 'Invalid reciter, Surah, or Ayah number.' }, 400);
    }
    const remoteUrl = `https://everyayah.com/data/${reciter.everyayahFolder}/${String(sNum).padStart(3, '0')}${String(aNum).padStart(3, '0')}.mp3`;
    const forwardHeaders: Record<string, string> = {};
    const range = request.headers.get('Range');
    if (range) forwardHeaders['Range'] = range;
    return fetch(remoteUrl, { headers: forwardHeaders });
  }

  // 4. Quran PDF Generator (Edge)
  if (method === 'GET' && pathname === '/api/quran/pdf') {
    const surahQuery = url.searchParams.get('surah') || '1';
    const isDownload = url.searchParams.get('download') === '1';
    const surahNums =
      surahQuery === 'compendium'
        ? [1, 36, 55, 67, 103, 112, 113, 114]
        : [Math.min(114, Math.max(1, Number(surahQuery) || 1))];

    try {
      const surahs = await Promise.all(surahNums.map((n) => fetchSurahEdge(n)));
      const sections = surahs.map((s) => ({
        heading: `Surah ${s.number}. ${s.englishName} (${s.englishTranslation})`,
        lines: s.ayahs.map(
          (a) => `${s.number}:${a.numberInSurah} - ${a.transliteration ? a.transliteration + ' | ' : ''}${a.english}`
        ),
      }));
      const pdfBytes = buildMinimalPdf(
        surahQuery === 'compendium'
          ? 'The Noble Quran - Essential Surahs Compendium'
          : `Surah ${surahs[0].number}. ${surahs[0].englishName} Study PDF`,
        sections
      );
      const fileName =
        surahQuery === 'compendium'
          ? 'Holy-Quran-Essential-Compendium-Al-Noor.pdf'
          : `Surah-${String(surahs[0].number).padStart(3, '0')}.pdf`;

      return new Response(new Uint8Array(pdfBytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `${isDownload ? 'attachment' : 'inline'}; filename="${fileName}"`,
        },
      });
    } catch {
      return jsonResponse({ error: 'Unable to generate Quran PDF.' }, 500);
    }
  }

  // Require GEMINI_API_KEY for Din AI & TTS endpoints
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      {
        error:
          'GEMINI_API_KEY is not configured in Cloudflare Pages environment variables.',
      },
      500
    );
  }

  // 5. Din AI Chat (SSE via Gemini REST v1beta with model failover + grounding citations)
  if (method === 'POST' && pathname === '/api/din/chat') {
    const body = (await request.json()) as {
      messages?: Array<{ role: 'user' | 'model'; text: string }>;
      useSearch?: boolean;
    };
    const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
    if (messages.length === 0) {
      return jsonResponse({ error: 'Messages array is required.' }, 400);
    }

    const models = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
    let upstream: Response | null = null;
    for (const modelName of models) {
      const payload: Record<string, unknown> = {
        contents: messages.map((m) => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(m.text ?? '') }],
        })),
        systemInstruction: {
          parts: [
            {
              text:
                'You are Din AI inside Al-Noor Sanctuary. Provide authentic, compassionate Islamic answers grounded in the Noble Quran and authentic Sunnah with Surah:Ayah and Hadith citations.',
            },
          ],
        },
      };
      if (body.useSearch) {
        payload.tools = [{ googleSearch: {} }];
      }
      const res = await fetch(
        `${GEMINI_BASE_V1BETA}/models/${modelName}:streamGenerateContent?alt=sse`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok && res.body) {
        upstream = res;
        break;
      }
    }

    if (!upstream || !upstream.body) {
      return jsonResponse({ error: 'Din AI model request failed.' }, 502);
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = upstream!.body!.getReader();
        let buf = '';
        const sourcesMap = new Map<string, string>();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const parts = buf.split('\n\n');
          buf = parts.pop() || '';
          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith('data:')) continue;
            const raw = line.slice(5).trim();
            if (!raw || raw === '[DONE]') continue;
            try {
              const parsed = JSON.parse(raw) as {
                candidates?: Array<{
                  content?: { parts?: Array<{ text?: string }> };
                  groundingMetadata?: {
                    groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
                  };
                }>;
              };
              const candidate = parsed.candidates?.[0];
              const text = candidate?.content?.parts
                ?.map((p) => p.text || '')
                .join('');
              if (text) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
              }
              const chunks = candidate?.groundingMetadata?.groundingChunks || [];
              for (const c of chunks) {
                if (c.web?.uri) {
                  sourcesMap.set(c.web.uri, c.web.title || c.web.uri);
                }
              }
            } catch {
              // Ignore partial frame
            }
          }
        }
        const sources = Array.from(sourcesMap.entries()).map(([uri, title]) => ({ uri, title }));
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ done: true, sources })}\n\n`)
        );
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  }

  // 5b. Deep Research Edge Endpoint (Grounded Synthesis on Cloudflare Pages)
  if (method === 'POST' && pathname === '/api/din/research/start') {
    const body = (await request.json()) as { topic?: string };
    const topic = body.topic?.trim();
    if (!topic) {
      return jsonResponse({ error: 'Research topic is required.' }, 400);
    }

    for (const modelName of ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']) {
      const res = await fetch(`${GEMINI_BASE_V1BETA}/models/${modelName}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Conduct a comprehensive, balanced scholarly Islamic research report on:\n"${topic}"\n\nStructure with:\n1. Quranic Foundations (with Surah:Ayah citations)\n2. Prophetic Traditions / Hadith Context (with collection names)\n3. Classical & Contemporary Fiqh Perspectives\n4. Practical Guidance & Summary.`,
                },
              ],
            },
          ],
          tools: [{ googleSearch: {} }],
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
        if (text) {
          return jsonResponse({
            id: `edge-${Date.now()}`,
            status: 'completed',
            text,
            fallbackMode: 'grounded-synthesis',
          });
        }
      }
    }

    return jsonResponse({ error: 'Scholarly research synthesis unavailable.' }, 502);
  }

  // 6. Document Analysis (Cloudflare Edge with failover)
  if (method === 'POST' && pathname === '/api/din/analyze-doc') {
    const formData = await request.formData();
    const file = formData.get('file');
    const questionRaw = formData.get('question');
    const question =
      typeof questionRaw === 'string' && questionRaw.trim()
        ? questionRaw.trim()
        : 'Provide a concise summary, key takeaways, structured facts, and any Islamic references.';

    if (!(file instanceof File)) {
      return jsonResponse({ error: 'Please upload a PDF, DOCX, XLSX, or PPTX file.' }, 400);
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const base64Data = uint8ToBase64(bytes);
    const mimeType = file.type || 'application/pdf';

    let lastStatus = 502;
    let lastError = 'Document analysis failed.';
    for (const modelName of ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']) {
      const res = await fetch(`${GEMINI_BASE_V1BETA}/models/${modelName}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { inlineData: { mimeType, data: base64Data } },
                {
                  text: `Analyze "${file.name}" and answer strictly from its contents: ${question}. Return JSON with keys: documentTitle, summary, keyPoints (string[]), structuredData ({label,value}[]), islamicReferences (string[]), answer.`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        return jsonResponse({
          fileName: file.name,
          mimeType,
          fileSize: file.size,
          analysis: JSON.parse(stripJsonFences(text)),
        });
      }
      lastStatus = res.status;
      lastError = await res.text();
    }

    return jsonResponse({ error: lastError || 'Document analysis failed.' }, lastStatus);
  }

  // 7. TTS Pronunciation (Cloudflare Edge)
  if (method === 'POST' && pathname === '/api/tts/pronounce') {
    const body = (await request.json()) as { text?: string; style?: string; voiceName?: string };
    if (!body.text?.trim()) {
      return jsonResponse({ error: 'Text for pronunciation is required.' }, 400);
    }

    for (const ttsModel of ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']) {
      const res = await fetch(
        `${GEMINI_BASE_V1BETA}/models/${ttsModel}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: body.text.trim(),
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: body.voiceName || 'Charon' },
                },
              },
            },
          }),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ inlineData?: { data?: string } }> };
          }>;
        };
        const audioBase64 = json.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioBase64) {
          return jsonResponse({ audioBase64, mimeType: 'audio/wav' });
        }
      }
    }

    return jsonResponse({ error: 'Pronunciation audio synthesis unavailable.' }, 502);
  }

  return jsonResponse({ error: 'API endpoint not found.' }, 404);
}
