"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Msg = { role: "user" | "model"; text: string };

type SubjectLink = {
  slug: string;
  name: string;
  handbookUrl: string | null;
  handbookLabel: string;
};

const SUGGESTIONS = [
  "What tools are covered in Unit 3?",
  "Explain the five-step teaching methodology",
  "What is my assignment for Unit 1?",
  "Difference between Zapier and n8n?",
];

export default function ChatWidget({ subjects = [] }: { subjects?: SubjectLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  /* ---- browser speech recognition (no API key, no cost) ---- */
  useEffect(() => {
    const SR =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
    if (!SR) return;
    setVoiceSupported(true);

    const rec = new SR();
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.continuous = false;

    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      setInput(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = (e: any) => {
      setListening(false);
      if (e.error === "not-allowed") setError("Microphone access was blocked by your browser.");
    };

    recognitionRef.current = rec;
    return () => {
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250);
  }, [open]);

  function toggleMic() {
    const rec = recognitionRef.current;
    if (!rec) return;
    setError("");
    if (listening) {
      rec.stop();
      setListening(false);
    } else {
      try {
        rec.start();
        setListening(true);
      } catch {
        /* start() throws if already running */
      }
    }
  }

  function speak(text: string) {
    if (!speakReplies || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    u.rate = 1.02;
    window.speechSynthesis.speak(u);
  }

  function stopSpeaking() {
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  }

  /* Handbook shown above the assistant button, for the subject being viewed. */
  const current = subjects.find((s) => pathname?.startsWith(`/subject/${s.slug}`));
  const handbook =
    (current?.handbookUrl ? current : undefined) ?? subjects.find((s) => s.handbookUrl);

  function unitHint() {
    const m = pathname?.match(/\/unit\/(\d+)/);
    return m ? `Unit ${m[1]}` : "";
  }

  async function send(question?: string) {
    const text = (question ?? input).trim();
    if (!text || busy) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    stopSpeaking();
    setError("");
    setInput("");

    const next: Msg[] = [...messages, { role: "user", text }];
    setMessages([...next, { role: "model", text: "" }]);
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, unit: unitHint() }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({ error: "Something went wrong." }));
        setMessages(next);
        setError(data.error ?? "Something went wrong.");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "model", text: answer }]);
      }

      if (!answer.trim()) {
        setMessages(next);
        setError("The assistant did not return an answer. Please try rephrasing.");
      } else {
        speak(answer);
      }
    } catch {
      setMessages(next);
      setError("Could not reach the assistant. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="dock">
        {handbook?.handbookUrl && !open && (
          <a
            className="handbook-btn"
            href={handbook.handbookUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <BookIcon />
            <span>{handbook.handbookLabel}</span>
          </a>
        )}

        <button
        className={`chat-fab ${open ? "is-open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Vidya" : "Open Vidya"}
      >
          {open ? <CloseIcon /> : <SparkIcon />}
          {!open && <span className="chat-fab-label">Ask Vidya</span>}
        </button>
      </div>

      <div className={`chat-panel ${open ? "is-open" : ""}`} role="dialog" aria-label="Vidya, the course assistant">
        <header className="chat-head">
          <div>
            <strong>Vidya</strong>
            <span>Your Agentic Tools study partner</span>
          </div>
          <div className="chat-head-actions">
            <button
              type="button"
              className={`chat-icon-btn ${speakReplies ? "on" : ""}`}
              title={speakReplies ? "Turn off read aloud" : "Read answers aloud"}
              aria-pressed={speakReplies}
              onClick={() => {
                if (speakReplies) stopSpeaking();
                setSpeakReplies((v) => !v);
              }}
            >
              {speakReplies ? <SpeakerIcon /> : <SpeakerMuteIcon />}
            </button>
            <button type="button" className="chat-icon-btn" title="Close" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
        </header>

        <div className="chat-body" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="chat-intro">
              <div className="chat-orb" aria-hidden>
                <SparkIcon />
              </div>
              <p>
                Hi, I&apos;m Vidya. Ask me about the units, tools, activities, sample prompts or your
                assignments — I answer from this subject&apos;s syllabus.
              </p>
              <div className="chat-suggest">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role}`}>
              {m.text || (busy && i === messages.length - 1 ? <Dots /> : null)}
            </div>
          ))}

          {error && <div className="chat-error">{error}</div>}
        </div>

        <div className="chat-input">
          {listening && <div className="chat-listening">Listening… speak now</div>}
          <textarea
            ref={inputRef}
            className="textarea"
            rows={1}
            value={input}
            placeholder="Ask about a unit, tool or assignment…"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
          />
          <div className="chat-input-actions">
            {voiceSupported && (
              <button
                type="button"
                className={`chat-icon-btn mic ${listening ? "rec" : ""}`}
                onClick={toggleMic}
                title={listening ? "Stop listening" : "Ask by voice"}
                aria-pressed={listening}
              >
                <MicIcon />
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => void send()}
              disabled={busy || !input.trim()}
            >
              {busy ? "…" : "Send"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Dots() {
  return (
    <span className="dots" aria-label="Thinking">
      <i />
      <i />
      <i />
    </span>
  );
}

function BookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5v-15z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M19 18v3H6.5A2.5 2.5 0 014 18.5" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M8 7.5h7M8 11h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" fill="currentColor" />
      <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" fill="currentColor" opacity=".7" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
function MicIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5 11a7 7 0 0014 0M12 18v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function SpeakerIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function SpeakerMuteIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
