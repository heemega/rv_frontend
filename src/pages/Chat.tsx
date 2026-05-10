import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiSend, FiMic, FiClock, FiPlus, FiX, FiTrash2 } from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import bot from "/leadrepbot.png";

const API_BASE = import.meta.env.VITE_BASE_URL;
const TYPING_MS_PER_CHAR = 12;

type Role = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: Role;
  text: string;
  createdAt?: string;
};

type ChatSession = {
  id: string;
  title: string | null;
  lastMessage: string | null;
  createdAt: string;
  updatedAt: string;
};

function beautify(md: string) {
  let s = md.trim();
  s = s.replace(/:\s*(?=\d+\.\s)/g, ":\n");
  s = s.replace(/(\d+)\.\s/g, "\n$1. ");
  s = s.replace(/\s-\s(?=[A-Z0-9])/g, "\n- ");
  s = s.replace(/\n{3,}/g, "\n\n");
  return s;
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 text-slate-500">
      <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]" />
      <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]" />
      <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" />
    </span>
  );
}

async function parseError(res: Response) {
  try {
    const json = await res.json();
    return json?.message || json?.errorMessage || res.statusText;
  } catch {
    return res.statusText;
  }
}

function formatTimestamp(input?: string | null) {
  if (!input) return "";
  try {
    const date = new Date(input);
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
    }).format(date);
  } catch {
    return "";
  }
}

export default function ChatPanel() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const pendingBufferRef = useRef<string>("");
  const aiTargetIdRef = useRef<string | null>(null);
  const gotFirstCharRef = useRef(false);
  const typingTimerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const authFetch = useCallback(async (path: string, init?: RequestInit) => {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("User token is missing");
    }
    const headers = new Headers(init?.headers ?? {});
    headers.set("Authorization", `Bearer ${token}`);
    if (!headers.has("Content-Type") && init?.body) {
      headers.set("Content-Type", "application/json");
    }
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
    if (!response.ok) {
      throw new Error(await parseError(response));
    }
    return response.json();
  }, []);

  const createSessionRequest = useCallback(
    async (title?: string): Promise<ChatSession> => {
      const json = await authFetch("/ai/chat/sessions", {
        method: "POST",
        body: JSON.stringify({ title }),
      });
      return json?.data as ChatSession;
    },
    [authFetch]
  );

  const fetchSessions = useCallback(async () => {
    try {
      const json = await authFetch("/ai/chat/sessions");
      const data = (json?.data as ChatSession[]) ?? [];

      if (!data.length) {
        const created = await createSessionRequest();
        setSessions([created]);
        setCurrentSessionId(created.id);
        setMessages([]);
        return;
      }

      setSessions(data);

      if (
        !currentSessionId ||
        !data.some((session) => session.id === currentSessionId)
      ) {
        setCurrentSessionId(data[0].id);
      }
    } catch (error: any) {
      setErrorNotice(error.message || "Failed to load chat sessions");
    }
  }, [authFetch, createSessionRequest, currentSessionId]);

  const loadSession = useCallback(
    async (sessionId: string) => {
      try {
        const json = await authFetch(`/ai/chat/sessions/${sessionId}`);
        const session = json?.data;
        const fetchedMessages: ChatMessage[] = (session?.messages ?? []).map(
          (msg: any) => ({
            id: msg.id,
            role: msg.role === "assistant" ? "assistant" : "user",
            text: msg.content,
            createdAt: msg.createdAt,
          })
        );
        setMessages(fetchedMessages);
        setErrorNotice(null);
      } catch (error: any) {
        setMessages([]);
        setErrorNotice(error.message || "Failed to load conversation history");
      }
    },
    [authFetch]
  );

  const createSession = useCallback(async () => {
    const created = await createSessionRequest();
    setSessions((prev) => [created, ...prev]);
    setCurrentSessionId(created.id);
    setMessages([]);
    setHistoryOpen(false);
    return created;
  }, [createSessionRequest]);

  const deleteSession = useCallback(
    async (sessionId: string) => {
      await authFetch(`/ai/chat/sessions/${sessionId}`, { method: "DELETE" });

      let shouldCreateNew = false;
      setSessions((prev) => {
        const next = prev.filter((session) => session.id !== sessionId);
        if (sessionId === currentSessionId) {
          if (next.length > 0) {
            setCurrentSessionId(next[0].id);
          } else {
            setCurrentSessionId(null);
            setMessages([]);
            shouldCreateNew = true;
          }
        }
        return next;
      });

      if (shouldCreateNew) {
        await createSession();
      } else {
        await fetchSessions();
      }
    },
    [authFetch, currentSessionId, createSession, fetchSessions]
  );

  const ensureTypingTimer = useMemo(
    () => () => {
      if (typingTimerRef.current) return;
      const id = window.setInterval(() => {
        const buffer = pendingBufferRef.current;
        const targetId = aiTargetIdRef.current;
        if (!buffer || !targetId) return;

        const take = Math.max(1, Math.floor(3 - Math.random() * 2));
        const slice = buffer.slice(0, take);
        pendingBufferRef.current = buffer.slice(take);

        if (!gotFirstCharRef.current && slice.length > 0) {
          gotFirstCharRef.current = true;
          setPendingId(null);
        }

        setMessages((prev) =>
          prev.map((message) =>
            message.id === targetId
              ? { ...message, text: message.text + slice }
              : message
          )
        );
      }, TYPING_MS_PER_CHAR);
      typingTimerRef.current = id;
    },
    []
  );

  useEffect(() => {
    if (!pendingId && !pendingBufferRef.current && typingTimerRef.current) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, [pendingId, messages]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    if (currentSessionId) {
      loadSession(currentSessionId);
    }
  }, [currentSessionId, loadSession]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, pendingId, sending]);

  const handleSelectSession = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId);
    setHistoryOpen(false);
  }, []);

  const handleToggleHistory = useCallback(() => {
    setHistoryOpen((prev) => !prev);
  }, []);

  const handleCreateNewSession = useCallback(async () => {
    await createSession();
  }, [createSession]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;

    let activeSessionId = currentSessionId;
    if (!activeSessionId) {
      const created = await createSession();
      activeSessionId = created.id;
    }

    const userMsg: ChatMessage = {
      id: window.crypto.randomUUID(),
      role: "user",
      text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    const aiId = window.crypto.randomUUID();
    aiTargetIdRef.current = aiId;
    setMessages((prev) => [...prev, { id: aiId, role: "assistant", text: "" }]);
    setPendingId(aiId);
    gotFirstCharRef.current = false;
    setSending(true);
    setErrorNotice(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User token is missing");

      const response = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          chatId: activeSessionId,
          message: text,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(await parseError(response));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let doneReading = false;

      ensureTypingTimer();

      while (!doneReading) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i];
          if (!line.startsWith("data:")) continue;
          const payload = line.replace(/^data:\s?/, "");
          if (payload === "[[END]]" || payload === "[DONE]") {
            doneReading = true;
            break;
          }
          pendingBufferRef.current += payload;
        }
        buffer = lines[lines.length - 1];
      }

      await fetchSessions();
    } catch (error: any) {
      setPendingId(null);
      setErrorNotice(error.message || "Failed to send message");
      setMessages((prev) =>
        prev.map((message) =>
          message.id === aiTargetIdRef.current
            ? {
                ...message,
                text: "Oops — I’m having trouble responding right now. Mind trying again?",
              }
            : message
        )
      );
    } finally {
      setSending(false);
    }
  }, [
    createSession,
    currentSessionId,
    fetchSessions,
    ensureTypingTimer,
    input,
    sending,
  ]);

  return (
    <div className="relative rounded-[26px] bg-white shadow-sm ring-1 ring-slate-200 p-4 sm:p-5">
      {historyOpen && (
        <div
          className="fixed inset-0 z-40 transition-opacity"
          onClick={handleToggleHistory}
        />
      )}
      <div className="flex items-center gap-3 mb-3 sm:mb-4 relative">
        <img src={bot} alt="bot" className="h-10 w-10 rounded-full" />
        <div className="flex-1">
          <p className="text-slate-500 text-xs uppercase tracking-wide">
            Ask LeadRep AI
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleCreateNewSession}
            className="h-8 w-8 grid place-items-center rounded-full text-slate-500 hover:bg-slate-100"
            aria-label="New chat"
          >
            <FiPlus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleHistory}
            className={`h-8 w-8 grid place-items-center rounded-full ${
              historyOpen ? "bg-teal-100 text-teal-600" : "text-slate-500"
            } hover:bg-slate-100`}
            aria-label="Chat history"
          >
            <FiClock className="h-4 w-4" />
          </button>
        </div>

        {historyOpen && (
          <div className="absolute right-0 top-full mt-3 z-50 w-100 h-[50vh] max-h-[50vh] rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-slate-100 flex flex-col">
            <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/80 rounded-t-2xl">
              <p className="text-sm font-semibold text-slate-700 capitalize">
                Chat History
              </p>
              <button
                type="button"
                onClick={handleToggleHistory}
                className="h-7 w-7 grid place-items-center rounded-full text-slate-400 hover:bg-slate-200"
                aria-label="Close history"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scroll pr-1 min-h-0">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className={`group flex items-start gap-3 px-4 py-3 transition-colors ${
                    session.id === currentSessionId
                      ? "bg-teal-50/80 ring-1 ring-teal-200"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <button
                    onClick={() => handleSelectSession(session.id)}
                    className="flex-1 text-left space-y-1"
                  >
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {session.title || "New Chat"}
                    </p>
                    <p className="text-xs text-slate-400 line-clamp-2">
                      {session.lastMessage || "Start a new conversation"}
                    </p>
                    <p className="text-[11px] uppercase tracking-wide text-slate-300">
                      {formatTimestamp(session.updatedAt)}
                    </p>
                  </button>
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      deleteSession(session.id);
                    }}
                    className="text-slate-300 hover:text-red-500 mt-1"
                    aria-label="Delete chat"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {!sessions.length && (
                <div className="px-4 py-3 text-sm text-slate-500">
                  No chat history yet.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {errorNotice && (
        <div className="mb-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
          {errorNotice}
        </div>
      )}

      <div
        ref={scrollRef}
        className={`relative h-[320px] sm:h-[360px] lg:h-[420px] rounded-2xl border border-slate-200 bg-gradient-to-b from-white via-white to-slate-50 px-3 sm:px-4 py-3 overflow-y-auto transition-transform ${
          historyOpen ? "md:translate-x-[-12px]" : ""
        }`}
      >
        {sending && (
          <div className="pointer-events-none absolute left-0 right-0 top-0 h-1 overflow-hidden rounded-t-2xl">
            <div className="h-full w-1/2 animate-[wiggle_1.2s_ease-in-out_infinite] bg-gradient-to-r from-teal-400 via-cyan-400 to-sky-400" />
          </div>
        )}

        <div className="space-y-2">
          {messages.map((message) => {
            const isUser = message.role === "user";
            const bubbleClasses = isUser
              ? "ml-auto bg-teal-400 text-white"
              : "bg-slate-100 text-slate-800";
            const content = !isUser ? beautify(message.text) : message.text;

            return (
              <div
                key={message.id}
                className={`max-w-[85%] w-fit rounded-2xl px-3 py-2 text-sm ${bubbleClasses}`}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: (props) => (
                      <p className="leading-6 mb-2 last:mb-0" {...props} />
                    ),
                    strong: (props) => (
                      <strong className="font-semibold" {...props} />
                    ),
                    em: (props) => (
                      <em className="italic text-slate-700" {...props} />
                    ),
                    ul: (props) => (
                      <ul
                        className="list-disc pl-5 space-y-1 mb-2"
                        {...props}
                      />
                    ),
                    ol: (props) => (
                      <ol
                        className="list-decimal pl-5 space-y-1 mb-2"
                        {...props}
                      />
                    ),
                    li: (props) => <li {...props} />,
                    a: (props) => (
                      <a
                        className="underline"
                        target="_blank"
                        rel="noreferrer"
                        {...props}
                      />
                    ),
                    code: ({
                      inline,
                      ...props
                    }: {
                      inline?: boolean;
                      [key: string]: any;
                    }) =>
                      inline ? (
                        <code className="bg-black/10 rounded px-1" {...props} />
                      ) : (
                        <code
                          className="block bg-black/10 rounded p-2 overflow-x-auto"
                          {...props}
                        />
                      ),
                    hr: () => <hr className="border-black/10 my-2" />,
                    h1: (props) => (
                      <h1 className="font-bold text-base mb-1" {...props} />
                    ),
                    h2: (props) => (
                      <h2 className="font-bold text-base mb-1" {...props} />
                    ),
                    h3: (props) => (
                      <h3 className="font-semibold text-sm mb-1" {...props} />
                    ),
                  }}
                >
                  {content}
                </ReactMarkdown>
              </div>
            );
          })}

          {pendingId && (
            <div className="max-w-[85%] w-fit rounded-2xl px-3 py-2 text-sm bg-slate-100 text-slate-800">
              <TypingDots />
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="relative flex-1">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Message LeadRep AI"
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-6 pr-14 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 grid place-items-center rounded-full text-slate-500 hover:bg-slate-100"
            aria-label="Record voice"
          >
            <FiMic className="h-5 w-5" />
          </button>
        </div>

        <button
          onClick={send}
          disabled={sending}
          aria-label="Send"
          className="h-12 w-12 grid place-items-center rounded-full bg-teal-400 text-white shadow hover:bg-teal-600 disabled:opacity-60"
        >
          <FiSend className="h-5 w-5" />
        </button>
      </div>

      <style>{`
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.4);
          border-radius: 9999px;
        }
        .custom-scroll:hover::-webkit-scrollbar-thumb {
          background: rgba(45, 212, 191, 0.5);
        }

        @keyframes wiggle {
          0% { transform: translateX(-50%); }
          50% { transform: translateX(50%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
