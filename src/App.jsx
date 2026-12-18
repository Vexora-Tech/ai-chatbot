import { useState, useEffect, useRef } from "react";
import Answer from "./Answer.jsx";
import { URL, API_KEY, HAS_API_KEY } from "./constants.js";

/* ------------------------------------------------------------------ */
/*  Small inline icons (no icon dependency)                            */
/* ------------------------------------------------------------------ */
const iconProps = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const SparkIcon = ({ size = 16, className = "" }) => (
  <svg {...iconProps} width={size} height={size} className={className}>
    <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3z" />
    <path d="M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8L19 15.5z" />
  </svg>
);

const PlusIcon = ({ size = 16 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const SunIcon = ({ size = 17 }) => (
  <svg {...iconProps} width={size} height={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const MoonIcon = ({ size = 17 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const TrashIcon = ({ size = 14 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const ChatIcon = ({ size = 15, className = "" }) => (
  <svg {...iconProps} width={size} height={size} className={className}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

const ArrowUpIcon = ({ size = 18 }) => (
  <svg {...iconProps} width={size} height={size} strokeWidth="2.5">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

const MenuIcon = ({ size = 18 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const CodeIcon = ({ size = 18 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
  </svg>
);

const GlobeIcon = ({ size = 18 }) => (
  <svg {...iconProps} width={size} height={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const BookIcon = ({ size = 18 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
  </svg>
);

const BulbIcon = ({ size = 18 }) => (
  <svg {...iconProps} width={size} height={size}>
    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z" />
  </svg>
);

/* Suggestion prompts shown on the empty state. Clicking one simply
   fills the composer (same input flow as typing) — nothing is sent
   until the user presses Enter / the send button. */
const SUGGESTIONS = [
  {
    icon: <CodeIcon />,
    title: "Explain React hooks",
    prompt: "Explain React hooks in simple words, with a small example",
  },
  {
    icon: <BulbIcon />,
    title: "Write binary search in Java",
    prompt: "Write a binary search function in Java and explain how it works",
  },
  {
    icon: <GlobeIcon />,
    title: "How REST APIs work",
    prompt: "How does a REST API work? Explain with a real-world example",
  },
  {
    icon: <BookIcon />,
    title: "Plan my DSA study",
    prompt: "Give me a 4-week study plan to learn data structures and algorithms",
  },
];

function App() {
  // ============ STATE MANAGEMENT ============
  const [question, setQuestion] = useState("");
  const [isClicked, setIsClicked] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [savedChats, setSavedChats] = useState({});
  const [activeChat, setActiveChat] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const chatContainerRef = useRef(null);
  const composerRef = useRef(null);

  // ============ EFFECT: LOAD DATA FROM LOCALSTORAGE ON MOUNT ============
  useEffect(() => {
    const savedHistory = localStorage.getItem("lastQuestion");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    const savedMode = localStorage.getItem("darkMode");
    if (savedMode) {
      setDarkMode(JSON.parse(savedMode));
    }

    const savedChatHistory = localStorage.getItem("savedChats");
    if (savedChatHistory) {
      setSavedChats(JSON.parse(savedChatHistory));
    }
  }, []);

  // ============ EFFECT: AUTO-SCROLL TO BOTTOM WHEN CHAT UPDATES ============
  useEffect(() => {
    if (chatContainerRef.current && isClicked) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatHistory, loading, isClicked]);

  // ============ EFFECT: AUTO-GROW THE COMPOSER ============
  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [question]);

  // ============ FUNCTION: toggleDarkMode() ============
  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", JSON.stringify(newMode));
  };

  // ============ FUNCTION: handleAsk() ============
  const handleAsk = async () => {
    if (!question.trim() || loading) return;

    // No API key configured: explain how to set one up instead of
    // firing a request that is guaranteed to fail. Nothing is saved
    // to history, since no conversation actually happened.
    if (!HAS_API_KEY) {
      const currentQuestion = question;
      setQuestion("");
      setIsClicked(true);
      setErr(null);
      setChatHistory((prev) => [
        ...prev,
        { type: "question", content: currentQuestion },
        {
          type: "error",
          content:
            "No API key configured, so I can't reach the AI yet. Copy .env.example to .env, set VITE_OPENROUTER_API_KEY to your OpenRouter key, then restart the dev server (npm run dev).",
        },
      ]);
      return;
    }

    const currentQuestion = question;
    setQuestion("");
    setIsClicked(true);
    setActiveChat(currentQuestion);
    setLoading(true);
    setErr(null);

    setChatHistory((prev) => [
      ...prev,
      { type: "question", content: currentQuestion },
    ]);

    // Save to history
    const existingHistory = localStorage.getItem("lastQuestion");
    let updatedHistory;
    if (existingHistory) {
      updatedHistory = [currentQuestion, ...JSON.parse(existingHistory)];
    } else {
      updatedHistory = [currentQuestion];
    }
    localStorage.setItem("lastQuestion", JSON.stringify(updatedHistory));
    setHistory(updatedHistory);

    try {
      const res = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          model: "google/gemma-3-4b-it:free",
          messages: [
            {
              role: "user",
              content: currentQuestion,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error?.message || res.statusText);
      }

      const data = await res.json();
      const dataString = data.choices[0].message.content;

      setChatHistory((prev) => {
        const newHistory = [
          ...prev,
          { type: "answer", content: dataString || "No response" },
        ];

        const updatedSavedChats = {
          ...savedChats,
          [currentQuestion]: newHistory,
        };
        setSavedChats(updatedSavedChats);
        localStorage.setItem("savedChats", JSON.stringify(updatedSavedChats));

        return newHistory;
      });
    } catch (err) {
      console.error("Error fetching response:", err);
      setErr(err?.message || "Failed to get response");

      setChatHistory((prev) => [
        ...prev,
        { type: "error", content: err?.message || "Failed to get response" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ============ FUNCTION: deleteHistoryItem() ============
  const deleteHistoryItem = (index) => {
    const deletedQuestion = history[index];
    const updatedHistory = history.filter((_, i) => i !== index);
    setHistory(updatedHistory);
    localStorage.setItem("lastQuestion", JSON.stringify(updatedHistory));

    const updatedSavedChats = { ...savedChats };
    delete updatedSavedChats[deletedQuestion];
    setSavedChats(updatedSavedChats);
    localStorage.setItem("savedChats", JSON.stringify(updatedSavedChats));

    if (activeChat === deletedQuestion) setActiveChat(null);
  };

  // ============ FUNCTION: clearAllHistory() ============
  const clearAllHistory = () => {
    setHistory([]);
    setSavedChats({});
    setActiveChat(null);
    localStorage.removeItem("lastQuestion");
    localStorage.removeItem("savedChats");
  };

  // ============ FUNCTION: loadPreviousChat() ============
  const loadPreviousChat = (chatQuestion) => {
    setIsClicked(true);
    setActiveChat(chatQuestion);
    setSidebarOpen(false);

    if (savedChats[chatQuestion]) {
      setChatHistory(savedChats[chatQuestion]);
    } else {
      setChatHistory([{ type: "question", content: chatQuestion }]);
    }

    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    }, 100);
  };

  // ============ FUNCTION: startNewChat() ============
  const startNewChat = () => {
    setQuestion("");
    setIsClicked(false);
    setChatHistory([]);
    setActiveChat(null);
    setSidebarOpen(false);
    composerRef.current?.focus();
  };

  const pickSuggestion = (prompt) => {
    setQuestion(prompt);
    composerRef.current?.focus();
  };

  const d = darkMode;

  // ============ MAIN RENDER ============
  return (
    <div
      className={`flex h-dvh overflow-hidden font-sans transition-colors duration-300 ${
        d ? "bg-[#131316] text-zinc-100" : "bg-[#faf9f7] text-zinc-900"
      }`}
    >
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* ========== LEFT SIDEBAR: CHAT HISTORY ========== */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          d
            ? "border-white/[0.06] bg-[#1a1a1e]"
            : "border-zinc-200/80 bg-[#f3f1ec]"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 pb-2 pt-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white shadow-lg shadow-fuchsia-500/25">
            <SparkIcon size={18} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold leading-tight tracking-tight">
              AI Chatbot
            </p>
            <p
              className={`text-xs leading-tight ${
                d ? "text-zinc-500" : "text-zinc-500"
              }`}
            >
              Powered by OpenRouter
            </p>
          </div>
        </div>

        {/* New chat */}
        <div className="px-4 pb-1 pt-4">
          <button
            onClick={startNewChat}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 active:scale-[0.99] ${
              d
                ? "bg-zinc-100 text-zinc-900 hover:bg-white"
                : "bg-zinc-900 text-white hover:bg-zinc-800"
            }`}
          >
            <PlusIcon size={16} />
            New chat
          </button>
        </div>

        {/* History list */}
        <p
          className={`px-5 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-[0.14em] ${
            d ? "text-zinc-500" : "text-zinc-400"
          }`}
        >
          Recent chats
        </p>
        <nav className="chat-scroll flex-1 overflow-y-auto px-3 pb-3">
          {history.length === 0 ? (
            <div
              className={`mx-1 rounded-xl border border-dashed px-4 py-5 text-center ${
                d ? "border-white/10" : "border-zinc-300/80"
              }`}
            >
              <ChatIcon
                size={20}
                className={`mx-auto mb-2 ${
                  d ? "text-zinc-600" : "text-zinc-400"
                }`}
              />
              <p
                className={`text-xs leading-relaxed ${
                  d ? "text-zinc-500" : "text-zinc-500"
                }`}
              >
                No chats yet.
                <br />
                Your conversations will appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {history.map((item, index) => {
                const isActive = item === activeChat;
                return (
                  <li key={index}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => loadPreviousChat(item)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && loadPreviousChat(item)
                      }
                      className={`group relative flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                        isActive
                          ? d
                            ? "bg-white/[0.08] text-white"
                            : "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200/80"
                          : d
                            ? "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                            : "text-zinc-600 hover:bg-white/70 hover:text-zinc-900"
                      }`}
                    >
                      <ChatIcon
                        size={15}
                        className={`shrink-0 ${
                          isActive
                            ? "text-violet-500"
                            : d
                              ? "text-zinc-600"
                              : "text-zinc-400"
                        }`}
                      />
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                        {item}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteHistoryItem(index);
                        }}
                        className={`shrink-0 rounded-md p-1 opacity-0 transition-all hover:text-red-500 focus-visible:opacity-100 group-hover:opacity-100 ${
                          d
                            ? "text-zinc-500 hover:bg-white/10"
                            : "text-zinc-400 hover:bg-zinc-100"
                        }`}
                        aria-label={`Delete chat: ${item}`}
                        title="Delete chat"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* Sidebar footer */}
        <div
          className={`space-y-1 border-t px-3 py-3 ${
            d ? "border-white/[0.06]" : "border-zinc-200/80"
          }`}
        >
          <button
            onClick={toggleDarkMode}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
              d
                ? "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                : "text-zinc-600 hover:bg-white/70 hover:text-zinc-900"
            }`}
            aria-label="Toggle dark mode"
          >
            {d ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            {d ? "Light mode" : "Dark mode"}
          </button>
          {history.length > 0 && (
            <button
              onClick={clearAllHistory}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
                d
                  ? "text-zinc-400 hover:bg-red-500/10 hover:text-red-400"
                  : "text-zinc-600 hover:bg-red-50 hover:text-red-600"
              }`}
            >
              <TrashIcon size={15} />
              Clear all history
            </button>
          )}
        </div>
      </aside>

      {/* ========== RIGHT SIDE: MAIN CHAT AREA ========== */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        {/* Ambient gradient glow */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-72 ${
            d
              ? "bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(139,92,246,0.16),transparent)]"
              : "bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(217,70,239,0.10),transparent)]"
          }`}
        />

        {/* Top bar */}
        <header className="relative z-10 flex items-center gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className={`rounded-lg p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 md:hidden ${
              d
                ? "text-zinc-300 hover:bg-white/[0.06]"
                : "text-zinc-600 hover:bg-zinc-900/[0.05]"
            }`}
            aria-label="Open sidebar"
          >
            <MenuIcon />
          </button>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
              d
                ? "border-white/[0.08] bg-white/[0.04] text-zinc-300"
                : "border-zinc-200 bg-white/70 text-zinc-600"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Gemma 3 · via OpenRouter
          </span>
          <div className="flex-1" />
          <button
            onClick={toggleDarkMode}
            className={`rounded-full p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
              d
                ? "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                : "text-zinc-500 hover:bg-zinc-900/[0.05] hover:text-zinc-900"
            }`}
            aria-label="Toggle dark mode"
            title={d ? "Switch to light mode" : "Switch to dark mode"}
          >
            {d ? <SunIcon /> : <MoonIcon />}
          </button>
        </header>

        {/* Messages */}
        <div
          ref={chatContainerRef}
          className="chat-scroll relative z-10 flex-1 overflow-y-auto scroll-smooth"
        >
          {!isClicked ? (
            /* ---------- Empty state ---------- */
            <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center justify-center px-5 py-10">
              <span className="rise-in flex h-16 w-16 items-center justify-center rounded-[20px] bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white shadow-xl shadow-fuchsia-500/30">
                <SparkIcon size={30} />
              </span>
              <h1
                className="rise-in mt-7 text-center text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ animationDelay: "60ms" }}
              >
                How can I help you today?
              </h1>
              <p
                className={`rise-in mt-3 max-w-md text-center text-[15px] leading-relaxed ${
                  d ? "text-zinc-400" : "text-zinc-500"
                }`}
                style={{ animationDelay: "120ms" }}
              >
                Ask anything — code, concepts, study plans and more. Answers
                come with Markdown formatting and syntax highlighting.
              </p>

              <div
                className="rise-in mt-9 grid w-full gap-3 sm:grid-cols-2"
                style={{ animationDelay: "180ms" }}
              >
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.title}
                    onClick={() => pickSuggestion(s.prompt)}
                    className={`group rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      d
                        ? "border-white/[0.08] bg-white/[0.03] hover:border-violet-400/40 hover:bg-white/[0.06]"
                        : "border-zinc-200 bg-white hover:border-violet-300 hover:shadow-lg hover:shadow-violet-500/10"
                    }`}
                  >
                    <span
                      className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                        d
                          ? "bg-violet-500/15 text-violet-300 group-hover:bg-violet-500/25"
                          : "bg-violet-50 text-violet-600 group-hover:bg-violet-100"
                      }`}
                    >
                      {s.icon}
                    </span>
                    <span className="block text-sm font-semibold">
                      {s.title}
                    </span>
                    <span
                      className={`mt-1 block text-[13px] leading-relaxed ${
                        d ? "text-zinc-500" : "text-zinc-500"
                      }`}
                    >
                      {s.prompt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* ---------- Conversation ---------- */
            <div className="mx-auto w-full max-w-3xl space-y-8 px-5 py-8 sm:px-6">
              {chatHistory.map((item, index) => (
                <div key={index} className="rise-in">
                  {item.type === "question" && (
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-[22px] rounded-br-md bg-gradient-to-br from-violet-600 to-fuchsia-600 px-5 py-3 text-[15px] leading-relaxed text-white shadow-md shadow-fuchsia-600/20 sm:max-w-[75%]">
                        <p className="whitespace-pre-wrap break-words">
                          {item.content}
                        </p>
                      </div>
                    </div>
                  )}

                  {(item.type === "answer" || item.type === "error") && (
                    <div className="flex gap-3.5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white shadow-md shadow-fuchsia-500/25">
                        <SparkIcon size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="mb-1.5 text-[13px] font-semibold">
                          AI Chatbot
                        </p>
                        <Answer
                          response={
                            item.type === "answer" ? item.content : null
                          }
                          err={item.type === "error" ? item.content : null}
                          darkMode={darkMode}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="rise-in flex gap-3.5" aria-live="polite">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white shadow-md shadow-fuchsia-500/25">
                    <SparkIcon size={15} />
                  </span>
                  <div>
                    <p className="mb-1.5 text-[13px] font-semibold">
                      AI Chatbot
                    </p>
                    <div
                      className={`flex items-center gap-2 pt-1.5 text-sm ${
                        d ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      <span className="flex gap-1" aria-hidden>
                        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-current" />
                        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-current" />
                        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-current" />
                      </span>
                      Thinking…
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ========== BOTTOM: COMPOSER ========== */}
        <div className="relative z-10 px-4 pb-4 pt-2 sm:px-6 sm:pb-5">
          <div className="mx-auto w-full max-w-3xl">
            <div
              className={`flex items-end gap-2 rounded-[26px] border p-2 pl-5 shadow-lg transition-all focus-within:ring-4 ${
                d
                  ? "border-white/[0.09] bg-[#1e1e22] shadow-black/30 focus-within:border-violet-400/50 focus-within:ring-violet-500/15"
                  : "border-zinc-200 bg-white shadow-zinc-900/[0.06] focus-within:border-violet-300 focus-within:ring-violet-500/10"
              }`}
            >
              <textarea
                ref={composerRef}
                rows={1}
                placeholder="Message AI Chatbot…"
                aria-label="Type your question"
                className={`chat-scroll max-h-40 flex-1 resize-none bg-transparent py-2 text-[15px] leading-relaxed outline-none ${
                  d
                    ? "text-zinc-100 placeholder:text-zinc-500"
                    : "text-zinc-900 placeholder:text-zinc-400"
                }`}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAsk();
                  }
                }}
                disabled={loading}
              />
              <button
                type="button"
                onClick={handleAsk}
                disabled={loading || !question.trim()}
                aria-label="Send message"
                title="Send message"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-600/25 transition-all hover:shadow-lg hover:shadow-fuchsia-600/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:shadow-none ${
                  d
                    ? "disabled:from-zinc-700 disabled:to-zinc-700 disabled:text-zinc-500"
                    : "disabled:from-zinc-200 disabled:to-zinc-200 disabled:text-zinc-400"
                }`}
              >
                <ArrowUpIcon />
              </button>
            </div>
            <p
              className={`mt-2.5 text-center text-xs ${
                d ? "text-zinc-600" : "text-zinc-400"
              }`}
            >
              AI can make mistakes — check important information. Press{" "}
              <span className="font-medium">Enter</span> to send,{" "}
              <span className="font-medium">Shift + Enter</span> for a new
              line.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
