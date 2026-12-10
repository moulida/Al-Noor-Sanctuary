import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  FileUp,
  Search,
  MessageSquare,
  Languages,
  FileText,
  Compass,
  Loader2,
  ExternalLink,
  Volume2,
  RotateCcw,
  Copy,
  Check,
  Globe,
} from 'lucide-react';
import {
  playArabicPronunciation,
  stopActivePronunciation,
} from '../utils/pronunciationAudio';

interface DinAiStudioProps {
  externalPrompt?: string | null;
  onExternalPromptConsumed?: () => void;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  sources?: Array<{ title: string; uri: string }>;
}

interface DocAnalysisResult {
  fileName: string;
  mimeType: string;
  fileSize: number;
  analysis: {
    documentTitle?: string;
    summary?: string;
    keyPoints?: string[];
    structuredData?: Array<{ label: string; value: string }>;
    islamicReferences?: string[];
    answer?: string;
  };
}

// Safe React Markdown renderer (no raw HTML injection)
function renderInlineTokens(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={keyCounter++} className="font-semibold text-[#1C1917]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={keyCounter++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={keyCounter++}
          className="font-mono text-xs bg-[#F2EFE9] px-1.5 py-0.5 rounded text-[#14532D]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (linkMatch) {
        tokens.push(
          <a
            key={keyCounter++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#14532D] underline hover:text-[#166534] inline-flex items-center gap-0.5"
          >
            {linkMatch[1]}
            <ExternalLink className="w-3 h-3 inline" />
          </a>
        );
      } else {
        tokens.push(token);
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${keyPrefix}`} className="list-disc pl-5 space-y-1.5 my-3 text-sm text-[#292524]">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInlineTokens(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(idx);
      elements.push(
        <h4 key={idx} className="text-base font-serif font-semibold text-[#1C1917] mt-4 mb-1.5">
          {renderInlineTokens(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      flushList(idx);
      elements.push(
        <h3 key={idx} className="text-xl font-serif font-semibold text-[#1C1917] mt-5 mb-2">
          {renderInlineTokens(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      flushList(idx);
      elements.push(
        <h2 key={idx} className="text-2xl font-serif font-semibold text-[#1C1917] mt-5 mb-2">
          {renderInlineTokens(line.slice(2))}
        </h2>
      );
    } else if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^\d+\.\s+/.test(line)) {
      listItems.push(line.replace(/^\d+\.\s+/, ''));
    } else {
      flushList(idx);
      elements.push(
        <p key={idx} className="text-sm text-[#292524] leading-relaxed my-2">
          {renderInlineTokens(line)}
        </p>
      );
    }
  });
  flushList(lines.length);

  return <Fragment>{elements}</Fragment>;
}

const LIVE_LANGUAGES = [
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'Urdu (اردو)' },
  { code: 'id', label: 'Indonesian (Bahasa Indonesia)' },
  { code: 'tr', label: 'Turkish (Türkçe)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'ms', label: 'Malay (Bahasa Melayu)' },
];

const PRESET_VOICES = [
  { id: '', label: "Mirror Speaker's Voice (Default)" },
  { id: 'Charon', label: 'Charon (Warm & Calm)' },
  { id: 'Kore', label: 'Kore (Clear & Crisp)' },
  { id: 'Puck', label: 'Puck (Conversational)' },
  { id: 'Zephyr', label: 'Zephyr (Gentle)' },
];

export function DinAiStudio({
  externalPrompt,
  onExternalPromptConsumed,
}: DinAiStudioProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'translate' | 'docs' | 'research'>('chat');

  // --- Tab 1: Din AI Chat State ---
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'As-salamu alaykum. I am **Din AI**, your always-available Islamic study and reflection companion. Ask me about the Quran, the Six Kalimas, Hadith, Science & Islam, Salah, or everyday ethics.',
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isStreamingChat, setIsStreamingChat] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [useSearchGrounding, setUseSearchGrounding] = useState<boolean>(true);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);
  const [copiedMsgIdx, setCopiedMsgIdx] = useState<number | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // --- Tab 2: Live Speech Translation State ---
  const [targetLang, setTargetLang] = useState<string>('ar');
  const [voiceName, setVoiceName] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translateStatus, setTranslateStatus] = useState<string>('Ready');
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [inputTranscripts, setInputTranscripts] = useState<string[]>([]);
  const [outputTranscripts, setOutputTranscripts] = useState<string[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // --- Tab 3: Document & File Analysis State ---
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docQuestion, setDocQuestion] = useState<string>('');
  const [isAnalyzingDoc, setIsAnalyzingDoc] = useState<boolean>(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [docResult, setDocResult] = useState<DocAnalysisResult | null>(null);

  // --- Tab 4: Deep Research Agent State ---
  const [researchTopic, setResearchTopic] = useState<string>('');
  const [researchFocus, setResearchFocus] = useState<string>('');
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [researchStatus, setResearchStatus] = useState<string | null>(null);
  const [researchThoughts, setResearchThoughts] = useState<string[]>([]);
  const [researchQueries, setResearchQueries] = useState<string[]>([]);
  const [researchUrls, setResearchUrls] = useState<string[]>([]);
  const [researchReport, setResearchReport] = useState<string>('');
  const [researchError, setResearchError] = useState<string | null>(null);
  const [followupQuestion, setFollowupQuestion] = useState<string>('');
  const [followupAnswer, setFollowupAnswer] = useState<string>('');
  const [isAskingFollowup, setIsAskingFollowup] = useState<boolean>(false);

  // Consume external prompt (from Kalimas, Quran Reader, Hadith, or Science & Islam)
  useEffect(() => {
    if (externalPrompt) {
      setActiveTab('chat');
      sendChatPrompt(externalPrompt, { forceInterrupt: true });
      onExternalPromptConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  // Auto-scroll chat container
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Clean up Live Translation resources on unmount
  useEffect(() => {
    return () => {
      stopLiveTranslation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll Deep Research progress
  useEffect(() => {
    if (!interactionId || researchStatus === 'completed' || researchStatus === 'failed') {
      return;
    }

    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/din/research/${encodeURIComponent(interactionId)}`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Failed to poll research status.');
        }

        if (Array.isArray(json.thoughts)) setResearchThoughts(json.thoughts);
        if (Array.isArray(json.searchQueries)) setResearchQueries(json.searchQueries);
        if (Array.isArray(json.visitedUrls)) setResearchUrls(json.visitedUrls);
        if (json.report) setResearchReport(json.report);
        setResearchStatus(json.status);

        if (json.status === 'failed') {
          setResearchError(json.error || 'Deep research task failed.');
        }
      } catch (err) {
        setResearchError(
          err instanceof Error ? err.message : 'Unable to retrieve research progress.'
        );
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [interactionId, researchStatus]);

  async function sendChatPrompt(
    textToSend: string,
    options?: { forceInterrupt?: boolean }
  ) {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    if (isStreamingChat) {
      if (options?.forceInterrupt && chatAbortRef.current) {
        chatAbortRef.current.abort();
      } else {
        return;
      }
    }

    setChatError(null);
    setLastFailedPrompt(null);
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages([...nextHistory, { role: 'model', text: '' }]);
    setChatInput('');
    setIsStreamingChat(true);

    const controller = new AbortController();
    chatAbortRef.current = controller;

    const executeFetch = async () => {
      const response = await fetch('/api/din/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          useSearch: useSearchGrounding,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Din AI error (${response.status})`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response stream available.');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;
          const payload = JSON.parse(payloadStr) as {
            text?: string;
            sources?: Array<{ title: string; uri: string }>;
            done?: boolean;
            error?: string;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text || payload.sources) {
            setMessages((prev) => {
              const copy = [...prev];
              const lastIdx = copy.length - 1;
              if (lastIdx >= 0 && copy[lastIdx].role === 'model') {
                copy[lastIdx] = {
                  ...copy[lastIdx],
                  text: copy[lastIdx].text + (payload.text || ''),
                  sources: payload.sources ?? copy[lastIdx].sources,
                };
              }
              return copy;
            });
          }
        }
      }
    };

    try {
      try {
        await executeFetch();
      } catch (firstErr) {
        if ((firstErr as Error)?.name === 'AbortError') throw firstErr;
        // One automatic transparent retry on transient transport drop
        await new Promise((r) => setTimeout(r, 500));
        await executeFetch();
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setChatError(err instanceof Error ? err.message : 'Unable to reach Din AI.');
      setLastFailedPrompt(trimmed);
      setMessages((prev) => prev.filter((m, idx) => !(idx === prev.length - 1 && m.text === '')));
    } finally {
      if (chatAbortRef.current === controller) {
        chatAbortRef.current = null;
      }
      setIsStreamingChat(false);
    }
  }

  async function handleSpeakAnswer(idx: number, rawText: string) {
    if (speakingMsgIdx === idx) {
      stopActivePronunciation();
      setSpeakingMsgIdx(null);
      return;
    }
    const clean = rawText.replace(/[*_`#>\[\]]/g, '').slice(0, 750);
    try {
      setSpeakingMsgIdx(idx);
      await playArabicPronunciation(clean, 1.0, () => setSpeakingMsgIdx(null));
    } catch {
      setSpeakingMsgIdx(null);
    }
  }

  function handleCopyMessage(idx: number, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedMsgIdx(idx);
      setTimeout(() => setCopiedMsgIdx(null), 2000);
    });
  }

  // --- Live Speech-to-Speech Translation (16kHz in / 24kHz out PCM) ---
  function pcmFloat32ToBase64(float32: Float32Array): string {
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function playPcm24kChunk(base64Audio: string) {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    const binary = atob(base64Audio);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = int16[i] / 32768;
    }

    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
    };
  }

  function clearAudioQueue() {
    for (const s of activeSourcesRef.current) {
      try {
        s.stop();
      } catch {
        // Ignore stop errors
      }
    }
    activeSourcesRef.current = [];
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }

  async function startLiveTranslation() {
    setTranslateError(null);
    setTranslateStatus('Connecting microphone & Live Translate...');
    setInputTranscripts([]);
    setOutputTranscripts([]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const params = new URLSearchParams({ targetLanguageCode: targetLang });
      if (voiceName) params.set('voiceName', voiceName);

      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live-translate?${params.toString()}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsTranslating(true);
        setTranslateStatus('Listening — Speak naturally');

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const b64 = pcmFloat32ToBase64(e.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({ audio: b64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data) as {
          inputTranscript?: string;
          outputTranscript?: string;
          audio?: string;
          interrupted?: boolean;
          error?: string;
          status?: string;
        };

        if (msg.error) {
          setTranslateError(msg.error);
          stopLiveTranslation();
          return;
        }
        if (msg.interrupted) {
          clearAudioQueue();
        }
        if (msg.inputTranscript) {
          setInputTranscripts((prev) => [...prev.slice(-8), msg.inputTranscript!]);
        }
        if (msg.outputTranscript) {
          setOutputTranscripts((prev) => [...prev.slice(-8), msg.outputTranscript!]);
        }
        if (msg.audio) {
          playPcm24kChunk(msg.audio);
        }
      };

      ws.onerror = () => {
        setTranslateError('WebSocket connection to Live Translation interrupted.');
        stopLiveTranslation();
      };

      ws.onclose = () => {
        setIsTranslating(false);
        setTranslateStatus('Session ended');
      };
    } catch (err) {
      setTranslateError(
        err instanceof Error
          ? err.message
          : 'Microphone access or Live Translation failed to initialize.'
      );
      stopLiveTranslation();
    }
  }

  function stopLiveTranslation() {
    clearAudioQueue();
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsTranslating(false);
    setTranslateStatus('Ready');
  }

  // --- Document Analysis Handler ---
  async function handleAnalyzeDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) {
      setDocError('Please choose a PDF, DOCX, XLSX, or PPTX file first.');
      return;
    }

    setDocError(null);
    setIsAnalyzingDoc(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (docQuestion.trim()) {
        formData.append('question', docQuestion.trim());
      }

      const res = await fetch('/api/din/analyze-doc', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Document analysis failed.');
      }
      setDocResult(json as DocAnalysisResult);
    } catch (err) {
      setDocError(err instanceof Error ? err.message : 'Unable to analyze file.');
    } finally {
      setIsAnalyzingDoc(false);
    }
  }

  // --- Deep Research Handler ---
  async function handleStartResearch(e: React.FormEvent) {
    e.preventDefault();
    if (!researchTopic.trim()) {
      setResearchError('Please enter a scholarly or historical topic to research.');
      return;
    }

    setResearchError(null);
    setResearchReport('');
    setResearchThoughts([]);
    setResearchQueries([]);
    setResearchUrls([]);
    setFollowupAnswer('');
    setResearchStatus('in_progress');
    setInteractionId(null);

    try {
      const res = await fetch('/api/din/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: researchTopic.trim(),
          focus: researchFocus.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not start Deep Research.');
      }
      if (json.fallbackMode && json.report) {
        setResearchReport(json.report);
        if (Array.isArray(json.visitedUrls)) setResearchUrls(json.visitedUrls);
        if (Array.isArray(json.thoughts)) setResearchThoughts(json.thoughts);
        if (Array.isArray(json.searchQueries)) setResearchQueries(json.searchQueries);
        setResearchStatus('completed');
        return;
      }
      setInteractionId(json.interactionId);
      setResearchStatus(json.status || 'in_progress');
    } catch (err) {
      setResearchStatus('failed');
      setResearchError(err instanceof Error ? err.message : 'Deep research failed to start.');
    }
  }

  async function handleResearchFollowup(e: React.FormEvent) {
    e.preventDefault();
    if (!interactionId || !followupQuestion.trim() || isAskingFollowup) return;

    setIsAskingFollowup(true);
    setResearchError(null);
    try {
      const res = await fetch('/api/din/research/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: interactionId,
          question: followupQuestion.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Follow-up request failed.');
      setFollowupAnswer(json.answer || '');
      setFollowupQuestion('');
    } catch (err) {
      setResearchError(err instanceof Error ? err.message : 'Follow-up failed.');
    } finally {
      setIsAskingFollowup(false);
    }
  }

  return (
    <section
      id="din-ai"
      className="py-20 border-t border-[#E4DFD5] bg-[#FAF8F4]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Section V · Din AI Sanctuary &amp; Scholarly Tools
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              Din AI — Guidance, Live Translation, Document Study &amp; Deep Research
            </h2>
          </div>

          {/* 4-Mode Workspace Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Din AI Chat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('translate')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'translate'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              Live Translation
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('docs')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'docs'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Analyze Docs &amp; Files
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('research')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'research'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Deep Research
            </button>
          </div>
        </div>

        {/* TAB 1: DIN AI CHAT */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-[#E4DFD5] p-6">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EBE6DF]">
                  <h3 className="text-xl font-serif font-semibold text-[#1C1917]">
                    Suggested Topics
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([
                        {
                          role: 'model',
                          text: 'As-salamu alaykum. Chat refreshed—how may I assist your Islamic study today?',
                        },
                      ]);
                      setChatError(null);
                      setLastFailedPrompt(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear
                  </button>
                </div>
                <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
                  Select any question or switch on Web Grounding for live cited answers.
                </p>

                <button
                  type="button"
                  onClick={() => setUseSearchGrounding((v) => !v)}
                  className={`mt-3 w-full inline-flex items-center justify-between px-3 py-2 text-xs font-medium rounded border transition-colors cursor-pointer ${
                    useSearchGrounding
                      ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                      : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#57534E]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    Web Citation Grounding
                  </span>
                  <span>{useSearchGrounding ? 'On' : 'Off'}</span>
                </button>

                <div className="mt-4 space-y-2">
                  {[
                    'Explain the meaning and virtues of Ayatul Kursi (2:255).',
                    'How does Islam encourage scientific observation and cosmic reflection?',
                    'How can I build Khushu (focus) in my five daily prayers?',
                    'Verify the chain and lesson of "Actions are judged by intentions."',
                    'Write a personal Dua for parents, knowledge, and peace of heart.',
                  ].map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendChatPrompt(q, { forceInterrupt: true })}
                      className="w-full text-left p-3 text-xs text-[#292524] bg-[#FAF8F4] hover:bg-[#EFECE6] border border-[#EBE6DF] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white border border-[#E4DFD5] flex flex-col h-[580px]">
              <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-6 space-y-5">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-4 ${
                        msg.role === 'user'
                          ? 'bg-[#14532D] text-[#FAF8F4] rounded-lg'
                          : 'bg-[#FAF8F4] border border-[#E4DFD5] text-[#1C1917]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1.5">
                        <p
                          className={`text-xs ${
                            msg.role === 'user' ? 'text-[#FAF8F4]/80' : 'text-[#9A6B2F]'
                          }`}
                        >
                          {msg.role === 'user' ? 'You' : 'Din AI'}
                        </p>
                        {msg.role === 'model' && msg.text && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSpeakAnswer(idx, msg.text)}
                              aria-label="Listen to Din AI response"
                              className={`p-1 rounded transition-colors cursor-pointer ${
                                speakingMsgIdx === idx
                                  ? 'bg-[#14532D] text-white'
                                  : 'text-[#57534E] hover:text-[#1C1917]'
                              }`}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(idx, msg.text)}
                              aria-label="Copy response"
                              className="p-1 rounded text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
                            >
                              {copiedMsgIdx === idx ? (
                                <Check className="w-3.5 h-3.5 text-[#14532D]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                      {msg.role === 'user' ? (
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                      ) : msg.text ? (
                        <>
                          <SafeMarkdown content={msg.text} />
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-[#E4DFD5] space-y-1">
                              <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                                Verified Web Sources
                              </p>
                              <div className="flex flex-wrap gap-3">
                                {msg.sources.map((s, si) => (
                                  <a
                                    key={si}
                                    href={s.uri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-[#14532D] hover:underline inline-flex items-center gap-1"
                                  >
                                    {s.title}
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-[#57534E]">Reflecting...</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {chatError && (
                <div className="px-6 py-2.5 bg-[#9A3412]/10 text-xs text-[#9A3412] flex items-center justify-between gap-4">
                  <span>{chatError}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => sendChatPrompt(lastFailedPrompt, { forceInterrupt: true })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#9A3412] text-white rounded text-xs font-medium shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retry
                    </button>
                  )}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChatPrompt(chatInput);
                }}
                className="p-4 border-t border-[#E4DFD5] flex items-center gap-3"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask Din AI about Quran verses, Hadith, Science & Islam, or Salah..."
                  className="flex-1 px-4 py-2.5 text-sm bg-[#FAF8F4] border border-[#E4DFD5] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D]"
                />
                <button
                  type="submit"
                  disabled={isStreamingChat || !chatInput.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] disabled:opacity-50 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE SPEECH-TO-SPEECH TRANSLATION */}
        {activeTab === 'translate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            <div className="lg:col-span-5 bg-white border border-[#E4DFD5] p-6 lg:p-8 space-y-6">
              <div>
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917]">
                  Real-Time Speech Translation
                </h3>
                <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
                  Speak in your natural language and hear instant spoken translation across Arabic, English, Urdu, Indonesian, Turkish, and more—helpful for khutbahs, study circles, and travel.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="text-xs font-medium text-[#57534E] block mb-1.5">
                    Target Translation Language
                  </span>
                  <select
                    value={targetLang}
                    disabled={isTranslating}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  >
                    {LIVE_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#57534E] block mb-1.5">
                    Interpreter Voice
                  </span>
                  <select
                    value={voiceName}
                    disabled={isTranslating}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  >
                    {PRESET_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {translateError && (
                <p className="text-xs text-[#9A3412] bg-[#9A3412]/10 p-3 rounded">
                  {translateError}
                </p>
              )}

              <div className="pt-2">
                {!isTranslating ? (
                  <button
                    type="button"
                    onClick={startLiveTranslation}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] text-sm font-medium transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    Start Live Translation
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopLiveTranslation}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#9A3412] text-[#FAF8F4] hover:bg-[#7C2D12] text-sm font-medium transition-colors cursor-pointer"
                  >
                    <MicOff className="w-4 h-4" />
                    Stop Microphone
                  </button>
                )}
                <p className="text-xs text-[#57534E] mt-2 text-center">{translateStatus}</p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E4DFD5] p-6 lg:p-8 flex flex-col justify-between min-h-[380px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                <div className="border border-[#EBE6DF] bg-[#FAF8F4] p-5 flex flex-col">
                  <p className="text-xs uppercase tracking-widest text-[#57534E] pb-3 border-b border-[#EBE6DF]">
                    Spoken Input Transcript
                  </p>
                  <div className="flex-1 pt-4 space-y-2 text-sm text-[#1C1917] leading-relaxed">
                    {inputTranscripts.length === 0 ? (
                      <p className="text-xs text-[#78716C] italic">
                        Your spoken words will transcribe here in real time.
                      </p>
                    ) : (
                      inputTranscripts.map((t, i) => <p key={i}>{t}</p>)
                    )}
                  </div>
                </div>

                <div className="border border-[#EBE6DF] bg-[#FAF8F4] p-5 flex flex-col">
                  <p className="text-xs uppercase tracking-widest text-[#14532D] pb-3 border-b border-[#EBE6DF]">
                    Translated Speech Transcript
                  </p>
                  <div className="flex-1 pt-4 space-y-2 text-sm text-[#1C1917] leading-relaxed">
                    {outputTranscripts.length === 0 ? (
                      <p className="text-xs text-[#78716C] italic">
                        Real-time translated captions and 24kHz audio output appear here.
                      </p>
                    ) : (
                      outputTranscripts.map((t, i) => <p key={i}>{t}</p>)
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ANALYZE DOCS & FILES */}
        {activeTab === 'docs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
            <form
              onSubmit={handleAnalyzeDoc}
              className="lg:col-span-5 bg-white border border-[#E4DFD5] p-6 lg:p-8 space-y-5"
            >
              <div>
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917]">
                  Analyze Islamic Texts, PDFs &amp; Study Files
                </h3>
                <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
                  Upload a PDF, Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) document to summarize key points, extract structured data, and ask grounded questions.
                </p>
              </div>

              <label className="block border border-dashed border-[#C7BFB1] bg-[#FAF8F4] p-6 text-center cursor-pointer hover:border-[#14532D] transition-colors">
                <FileUp className="w-6 h-6 text-[#14532D] mx-auto mb-2" />
                <span className="text-sm font-medium text-[#1C1917] block">
                  {selectedFile ? selectedFile.name : 'Select PDF, DOCX, XLSX, or PPTX'}
                </span>
                <span className="text-xs text-[#57534E] block mt-1">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                    : 'Maximum file size 25 MB'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.xlsx,.pptx,.txt,.csv"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setSelectedFile(f);
                    setDocError(null);
                  }}
                  className="sr-only"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57534E] block mb-1.5">
                  Question or Extraction Focus (Optional)
                </span>
                <textarea
                  rows={3}
                  value={docQuestion}
                  onChange={(e) => setDocQuestion(e.target.value)}
                  placeholder="e.g., Summarize the main rulings, list all cited Quran verses, or extract financial figures..."
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D]"
                />
              </label>

              {docError && (
                <p className="text-xs text-[#9A3412] bg-[#9A3412]/10 p-3 rounded">
                  {docError}
                </p>
              )}

              <button
                type="submit"
                disabled={isAnalyzingDoc || !selectedFile}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] disabled:opacity-50 text-sm font-medium transition-colors cursor-pointer"
              >
                {isAnalyzingDoc ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Document...
                  </>
                ) : (
                  'Analyze Document'
                )}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#E4DFD5] p-6 lg:p-8 min-h-[420px]">
              {!docResult ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <FileText className="w-8 h-8 text-[#9A6B2F] mb-3" />
                  <p className="text-lg font-serif text-[#1C1917]">
                    No document analyzed yet
                  </p>
                  <p className="text-xs text-[#57534E] mt-1 max-w-sm">
                    Upload a sermon outline, Zakat spreadsheet, syllabus, or scholarly PDF to view structured insights grounded in the file.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="pb-4 border-b border-[#EBE6DF]">
                    <p className="text-xs text-[#57534E]">
                      Analyzed File · {docResult.fileName}
                    </p>
                    <h4 className="text-2xl font-serif font-semibold text-[#1C1917] mt-1">
                      {docResult.analysis.documentTitle || docResult.fileName}
                    </h4>
                  </div>

                  {docResult.analysis.answer && (
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#14532D] font-medium mb-1.5">
                        Direct Answer
                      </p>
                      <p className="text-sm text-[#1C1917] leading-relaxed">
                        {docResult.analysis.answer}
                      </p>
                    </div>
                  )}

                  {docResult.analysis.summary && (
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-1.5">
                        Executive Summary
                      </p>
                      <p className="text-sm text-[#292524] leading-relaxed">
                        {docResult.analysis.summary}
                      </p>
                    </div>
                  )}

                  {docResult.analysis.keyPoints && docResult.analysis.keyPoints.length > 0 && (
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-2">
                        Key Takeaways
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#292524]">
                        {docResult.analysis.keyPoints.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {docResult.analysis.structuredData &&
                    docResult.analysis.structuredData.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-2">
                          Extracted Structured Data
                        </p>
                        <div className="border border-[#EBE6DF] divide-y divide-[#EBE6DF]">
                          {docResult.analysis.structuredData.map((row, i) => (
                            <div
                              key={i}
                              className="px-4 py-2.5 flex items-baseline justify-between gap-4 text-sm"
                            >
                              <span className="font-medium text-[#1C1917]">{row.label}</span>
                              <span className="text-[#57534E] text-right">{row.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {docResult.analysis.islamicReferences &&
                    docResult.analysis.islamicReferences.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-widest text-[#9A6B2F] font-medium mb-2">
                          Referenced Verses &amp; Citations
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-[#292524]">
                          {docResult.analysis.islamicReferences.map((ref, i) => (
                            <li key={i}>{ref}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: AUTONOMOUS DEEP RESEARCH */}
        {activeTab === 'research' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
            <form
              onSubmit={handleStartResearch}
              className="lg:col-span-5 bg-white border border-[#E4DFD5] p-6 lg:p-8 space-y-5"
            >
              <div>
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917]">
                  Autonomous Deep Research
                </h3>
                <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
                  Launch multi-step autonomous web research with live progress, search trace, and cited scholarly synthesis.
                </p>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#57534E] block mb-1.5">
                  Research Topic
                </span>
                <textarea
                  rows={3}
                  value={researchTopic}
                  onChange={(e) => setResearchTopic(e.target.value)}
                  placeholder="e.g., Preservation and compilation history of the Noble Quran manuscripts..."
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#57534E] block mb-1.5">
                  Specific Angle or Focus (Optional)
                </span>
                <input
                  type="text"
                  value={researchFocus}
                  onChange={(e) => setResearchFocus(e.target.value)}
                  placeholder="e.g., Compare early Sana'a and Topkapi codices"
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D]"
                />
              </label>

              <div className="space-y-1.5">
                <p className="text-xs text-[#57534E]">Quick Topics:</p>
                {[
                  'History and principles of Islamic geometric art in mosque architecture',
                  'Scientific contributions of Bayt al-Hikmah scholars in Baghdad',
                ].map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setResearchTopic(preset)}
                    className="w-full text-left px-3 py-2 text-xs bg-[#FAF8F4] hover:bg-[#EFECE6] border border-[#EBE6DF] text-[#292524] transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {researchError && (
                <p className="text-xs text-[#9A3412] bg-[#9A3412]/10 p-3 rounded">
                  {researchError}
                </p>
              )}

              <button
                type="submit"
                disabled={researchStatus === 'in_progress'}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] disabled:opacity-50 text-sm font-medium transition-colors cursor-pointer"
              >
                {researchStatus === 'in_progress' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Researching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Start Deep Research
                  </>
                )}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#E4DFD5] p-6 lg:p-8 min-h-[460px] space-y-6">
              {!researchStatus ? (
                <div className="py-16 text-center">
                  <Compass className="w-8 h-8 text-[#9A6B2F] mx-auto mb-3" />
                  <p className="text-lg font-serif text-[#1C1917]">
                    Ready to investigate your inquiry
                  </p>
                  <p className="text-xs text-[#57534E] mt-1 max-w-sm mx-auto">
                    Live reasoning steps, search queries, and the final cited synthesis will appear here.
                  </p>
                </div>
              ) : (
                <>
                  {/* Live Progress & Proof of Work */}
                  <div className="pb-4 border-b border-[#EBE6DF] flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#57534E]">
                        Research Status
                      </p>
                      <p className="text-base font-serif font-semibold text-[#1C1917] mt-0.5 capitalize">
                        {researchStatus === 'in_progress'
                          ? 'Investigating sources & synthesizing findings...'
                          : researchStatus}
                      </p>
                    </div>
                    {researchStatus === 'in_progress' && (
                      <Loader2 className="w-5 h-5 text-[#14532D] animate-spin shrink-0" />
                    )}
                  </div>

                  {/* Reasoning Thoughts & Search Queries */}
                  {(researchThoughts.length > 0 || researchQueries.length > 0) && (
                    <div className="bg-[#FAF8F4] border border-[#EBE6DF] p-4 space-y-3">
                      {researchQueries.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[#14532D] mb-1">
                            Web Searches Executed ({researchQueries.length})
                          </p>
                          <ul className="list-disc pl-4 text-xs text-[#57534E] space-y-0.5">
                            {researchQueries.slice(0, 6).map((q, i) => (
                              <li key={i}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {researchThoughts.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[#9A6B2F] mb-1">
                            Latest Research Progress
                          </p>
                          <p className="text-xs text-[#292524] leading-relaxed">
                            {researchThoughts[researchThoughts.length - 1]}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Full Report */}
                  {researchReport && (
                    <div className="pt-2">
                      <SafeMarkdown content={researchReport} />
                    </div>
                  )}

                  {/* Visited Sources */}
                  {researchUrls.length > 0 && (
                    <div className="pt-4 border-t border-[#EBE6DF]">
                      <p className="text-xs uppercase tracking-widest text-[#57534E] mb-2">
                        Consulted Sources
                      </p>
                      <ul className="space-y-1 text-xs">
                        {researchUrls.map((url, idx) => (
                          <li key={idx}>
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#14532D] hover:underline break-all"
                            >
                              {url}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Follow-up Question after completion */}
                  {researchStatus === 'completed' && (
                    <form
                      onSubmit={handleResearchFollowup}
                      className="pt-6 border-t border-[#EBE6DF] space-y-3"
                    >
                      <p className="text-xs font-medium text-[#1C1917]">
                        Ask a Follow-up Question on This Report
                      </p>
                      <div className="flex items-center gap-3">
                        <input
                          type="text"
                          value={followupQuestion}
                          onChange={(e) => setFollowupQuestion(e.target.value)}
                          placeholder="Elaborate on any section or ask for additional comparison..."
                          className="flex-1 px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                        />
                        <button
                          type="submit"
                          disabled={isAskingFollowup || !followupQuestion.trim()}
                          className="px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF8F4] text-xs font-medium hover:bg-[#166534] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isAskingFollowup ? 'Thinking...' : 'Ask Follow-up'}
                        </button>
                      </div>
                      {followupAnswer && (
                        <div className="mt-4 p-4 bg-[#FAF8F4] border border-[#E4DFD5]">
                          <SafeMarkdown content={followupAnswer} />
                        </div>
                      )}
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
