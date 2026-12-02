import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { RotateCcw, Send, Square } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  getAvatarIcon,
  getGoogleFontUrl,
  normalizeHexColor,
  type WidgetConfig,
} from "@/lib/widget-config";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatWidgetProps {
  config: WidgetConfig;
  fullHeight?: boolean;
  className?: string;
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="chat-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function ChatWidget({ config, fullHeight = false, className }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const accent = normalizeHexColor(config.accent);
  const AvatarIcon = getAvatarIcon(config.icon);
  const isLight = config.theme === "light";

  useEffect(() => {
    const fontUrl = getGoogleFontUrl(config.font);
    if (!fontUrl) return;
    const id = `raspi-font-${config.font.toLowerCase().replace(/\s+/g, "-")}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = fontUrl;
    document.head.appendChild(link);
  }, [config.font]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const resetChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setInput("");
    setError(null);
    setIsStreaming(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const history = [...messages, userMsg];

    setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
          systemPrompt: config.sysprompt,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errBody?.error ?? "Unable to reach the AI assistant.");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream available.");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx = buffer.indexOf("\n\n");
        while (idx !== -1) {
          const chunk = buffer.slice(0, idx).trim();
          buffer = buffer.slice(idx + 2);
          if (chunk.startsWith("data:")) {
            const payload = chunk.slice(5).trim();
            if (payload === "[DONE]") break;
            try {
              const parsed = JSON.parse(payload) as { delta?: string; error?: string };
              if (parsed.error) {
                setError(parsed.error);
              } else if (parsed.delta) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: m.content + parsed.delta } : m,
                  ),
                );
              }
            } catch {
              // Ignore malformed partial frame
            }
          }
          idx = buffer.indexOf("\n\n");
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User stopped streaming; preserve partial reply
      } else {
        setError(err instanceof Error ? err.message : "Failed to send message.");
        setMessages((prev) =>
          prev.filter((m) => m.id !== assistantId || m.content.trim().length > 0),
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const themeVars = {
    fontFamily: `"${config.font}", "Inter", system-ui, sans-serif`,
    "--w-accent": accent,
    "--w-bg": isLight ? "var(--widget-light-bg)" : "var(--widget-dark-bg)",
    "--w-header": isLight ? "var(--widget-light-header)" : "var(--widget-dark-header)",
    "--w-surface": isLight ? "var(--widget-light-surface)" : "var(--widget-dark-surface)",
    "--w-border": isLight ? "var(--widget-light-border)" : "var(--widget-dark-border)",
    "--w-fg": isLight ? "var(--widget-light-fg)" : "var(--widget-dark-fg)",
    "--w-muted": isLight ? "var(--widget-light-muted)" : "var(--widget-dark-muted)",
  } as CSSProperties;

  return (
    <div
      style={themeVars}
      className={cn(
        "flex flex-col overflow-hidden bg-[var(--w-bg)] text-[var(--w-fg)]",
        fullHeight
          ? "h-screen w-full"
          : "h-[520px] w-full rounded-2xl border border-[var(--w-border)]",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-[var(--w-border)] bg-[var(--w-header)] px-4 py-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-primary-foreground"
          style={{ backgroundColor: accent }}
        >
          <AvatarIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold leading-tight">
            {config.name || "RaspiAI"}
          </div>
          <div className="truncate text-xs text-[var(--w-muted)]">
            {config.description || "Your Friendly AI"}
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={resetChat}
            aria-label="Reset chat"
            title="Reset chat"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--w-border)] bg-[var(--w-bg)] text-[var(--w-muted)] transition-colors hover:bg-[var(--w-surface)] hover:text-[var(--w-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <div
              className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-primary-foreground shadow-lg"
              style={{ backgroundColor: accent }}
            >
              <AvatarIcon className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold">
              Welcome to {config.name || "RaspiAI"}
            </h3>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--w-muted)]">
              {config.welcome || "I'm here to help! Ask me anything."}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex items-end gap-2",
                  msg.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                {msg.role === "assistant" && (
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-primary-foreground"
                    style={{ backgroundColor: accent }}
                  >
                    <AvatarIcon className="h-3.5 w-3.5" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "whitespace-pre-wrap rounded-br-sm text-primary-foreground"
                      : "rounded-bl-sm bg-[var(--w-surface)] text-[var(--w-fg)]",
                  )}
                  style={msg.role === "user" ? { backgroundColor: accent } : undefined}
                >
                  {msg.content ? (
                    msg.role === "assistant" ? (
                      <MarkdownMessage content={msg.content} />
                    ) : (
                      msg.content
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 py-1 opacity-70">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="mx-4 mb-2 rounded-lg bg-destructive/15 px-3 py-1.5 text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="border-t border-[var(--w-border)] bg-[var(--w-header)] px-3.5 pb-3 pt-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            aria-label="Chat message"
            className="h-10 flex-1 rounded-xl border border-[var(--w-border)] bg-[var(--w-bg)] px-3.5 text-sm text-[var(--w-fg)] placeholder:text-[var(--w-muted)] focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={stopStreaming}
              aria-label="Stop response"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-primary-foreground transition-opacity hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              <Square className="h-4 w-4 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: accent }}
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </form>

        {config.showPoweredBy && (
          <p className="mt-2.5 text-center text-[11px] text-[var(--w-muted)]">
            Powered by{" "}
            <a
              href="https://noahscratch493.github.io/raspiai"
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
              style={{ color: accent }}
            >
              RaspiAI
            </a>{" "}
            • Free AI widgets for everyone.
          </p>
        )}
      </div>
    </div>
  );
}
