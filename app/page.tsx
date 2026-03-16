"use client";

import {
  useState,
  useRef,
  useEffect,
  KeyboardEvent,
  CSSProperties,
} from "react";

const SUGGESTED_PROMPTS: string[] = [
  "What is Earned Wage Access?",
  "How can I avoid payday loans?",
  "Tips for budgeting on a tight income",
  "How does early wage access help employers?",
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

function TypingIndicator() {
  return (
    <div
      style={{
        display: "flex",
        gap: 6,
        padding: "8px 0",
        alignItems: "center",
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#6EE7B7",
            animation: `bounce 1.2s ease-in-out ${i * 0.15}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ role, content }: Message) {
  const isUser = role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 12,
        animation: "fadeSlide 0.3s ease-out",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: "linear-gradient(135deg, #059669, #34D399)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            marginRight: 10,
            flexShrink: 0,
            marginTop: 2,
            boxShadow: "0 2px 8px rgba(5,150,105,0.3)",
          }}
        >
          💰
        </div>
      )}
      <div
        style={{
          maxWidth: "78%",
          padding: "12px 16px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #059669, #047857)"
            : "rgba(255,255,255,0.06)",
          color: isUser ? "#fff" : "rgba(255,255,255,0.88)",
          fontSize: 14,
          lineHeight: 1.55,
          border: isUser ? "none" : "1px solid rgba(255,255,255,0.08)",
          letterSpacing: "0.01em",
        }}
      >
        {content}
      </div>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError("Connection issue — please try again.");
      console.error(err);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          height: "min(700px, 90vh)",
          display: "flex",
          flexDirection: "column",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow:
            "0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) inset",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(5,150,105,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "linear-gradient(135deg, #059669, #34D399)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                boxShadow: "0 4px 16px rgba(5,150,105,0.35)",
              }}
            >
              💰
            </div>
            <div>
              <div
                style={{
                  color: "#fff",
                  fontSize: 16,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                }}
              >
                Financial Wellness Agent
              </div>
              <div
                style={{
                  color: "rgba(110,231,183,0.7)",
                  fontSize: 12,
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginTop: 2,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#34D399",
                    display: "inline-block",
                    animation: "pulse 2s ease infinite",
                  }}
                />
                Powered by Claude AI
              </div>
            </div>
          </div>
          <div
            style={{
              marginTop: 10,
              padding: "8px 12px",
              background: "rgba(5,150,105,0.08)",
              borderRadius: 10,
              border: "1px solid rgba(5,150,105,0.12)",
              color: "rgba(255,255,255,0.5)",
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: "0.02em",
            }}
          >
            EWA Support · Budgeting · Financial Wellness · Debt Avoidance
          </div>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 20px 8px",
          }}
        >
          {messages.length === 0 && (
            <div style={{ animation: "fadeSlide 0.5s ease-out" }}>
              <div
                style={{
                  textAlign: "center",
                  color: "rgba(255,255,255,0.35)",
                  fontSize: 13,
                  marginBottom: 20,
                  lineHeight: 1.6,
                }}
              >
                Ask me anything about Earned Wage Access,
                <br />
                budgeting, or financial wellness.
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                }}
              >
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 12,
                      border: "1px solid rgba(255,255,255,0.08)",
                      background: "rgba(255,255,255,0.03)",
                      color: "rgba(255,255,255,0.6)",
                      fontSize: 12,
                      lineHeight: 1.4,
                      cursor: "pointer",
                      textAlign: "left" as const,
                      transition: "all 0.2s ease",
                      fontFamily: "inherit",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "rgba(5,150,105,0.1)";
                      el.style.borderColor = "rgba(5,150,105,0.25)";
                      el.style.color = "rgba(255,255,255,0.85)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "rgba(255,255,255,0.03)";
                      el.style.borderColor = "rgba(255,255,255,0.08)";
                      el.style.color = "rgba(255,255,255,0.6)";
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble key={i} role={msg.role} content={msg.content} />
          ))}

          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #059669, #34D399)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                💰
              </div>
              <TypingIndicator />
            </div>
          )}

          {error && (
            <div
              style={{
                textAlign: "center",
                color: "#F87171",
                fontSize: 13,
                padding: "8px 0",
              }}
            >
              {error}
            </div>
          )}
        </div>

        {/* Input */}
        <div
          style={{
            padding: "16px 20px 20px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about EWA, budgeting, saving..."
              disabled={loading}
              style={{
                flex: 1,
                padding: "12px 16px",
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.04)",
                color: "#fff",
                fontSize: 14,
                fontFamily: "inherit",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) =>
                (e.target.style.borderColor = "rgba(5,150,105,0.4)")
              }
              onBlur={(e) =>
                (e.target.style.borderColor = "rgba(255,255,255,0.08)")
              }
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                border: "none",
                background:
                  loading || !input.trim()
                    ? "rgba(255,255,255,0.05)"
                    : "linear-gradient(135deg, #059669, #047857)",
                color:
                  loading || !input.trim() ? "rgba(255,255,255,0.2)" : "#fff",
                fontSize: 18,
                cursor: loading || !input.trim() ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s",
                flexShrink: 0,
                boxShadow:
                  loading || !input.trim()
                    ? "none"
                    : "0 4px 12px rgba(5,150,105,0.3)",
              }}
            >
              ↑
            </button>
          </div>
          <div
            style={{
              textAlign: "center",
              marginTop: 10,
              fontSize: 10,
              color: "rgba(255,255,255,0.2)",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            Built with Next.js + Claude API · Demo Project
          </div>
        </div>
      </div>
    </div>
  );
}
