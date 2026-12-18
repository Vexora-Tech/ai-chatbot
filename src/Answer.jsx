import React, { useEffect, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  vscDarkPlus,
  vs,
} from "react-syntax-highlighter/dist/esm/styles/prism";

/* A single fenced code block: language label, copy button and
   syntax-highlighted code. */
function CodeBlock({ language, code, darkMode }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — leave the button as-is */
    }
  };

  return (
    <div
      className={`my-4 overflow-hidden rounded-xl border ${
        darkMode ? "border-white/[0.08]" : "border-zinc-200"
      }`}
    >
      <div
        className={`flex items-center justify-between px-4 py-2 text-xs ${
          darkMode
            ? "border-b border-white/[0.06] bg-white/[0.04] text-zinc-400"
            : "border-b border-zinc-200 bg-zinc-50 text-zinc-500"
        }`}
      >
        <span className="font-mono font-semibold uppercase tracking-wider">
          {language}
        </span>
        <button
          onClick={copy}
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
            darkMode
              ? "hover:bg-white/10 hover:text-zinc-100"
              : "hover:bg-zinc-200/70 hover:text-zinc-900"
          }`}
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-emerald-500"
                aria-hidden
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={darkMode ? vscDarkPlus : vs}
        customStyle={{
          margin: 0,
          padding: "1rem 1.125rem",
          fontSize: "0.84375rem",
          lineHeight: "1.65",
          background: darkMode ? "#17171b" : "#fbfaf8",
        }}
        showLineNumbers={code.split("\n").length > 3}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export default function Answer({ response, err, darkMode = false }) {
  // ============ STATE MANAGEMENT ============
  const [displayedText, setDisplayedText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  // ============ EFFECT: HANDLE RESPONSE STREAMING ANIMATION ============
  useEffect(() => {
    if (!response) {
      setDisplayedText("");
      return;
    }

    const fullText = Array.isArray(response)
      ? response.join("\n\n")
      : String(response);

    setDisplayedText("");
    setIsStreaming(true);

    let currentIndex = 0;
    // Reveal the answer over ~80 ticks regardless of length, so long
    // answers (especially ones with code blocks, which re-highlight on
    // every render) finish streaming promptly with a typewriter feel.
    const step = Math.max(3, Math.ceil(fullText.length / 80));
    const streamInterval = setInterval(() => {
      if (currentIndex < fullText.length) {
        currentIndex = Math.min(currentIndex + step, fullText.length);
        setDisplayedText(fullText.slice(0, currentIndex));
      } else {
        setIsStreaming(false);
        clearInterval(streamInterval);
      }
    }, 15);

    return () => clearInterval(streamInterval);
  }, [response]);

  const bodyText = darkMode ? "text-zinc-200" : "text-zinc-700";

  /* Render inline Markdown within a line: **bold** and `code`. */
  const renderInline = (text, keyPrefix) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong
            key={`${keyPrefix}-${idx}`}
            className={`font-semibold ${
              darkMode ? "text-white" : "text-zinc-900"
            }`}
          >
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={`${keyPrefix}-${idx}`}
            className={`rounded-md px-1.5 py-0.5 font-mono text-[0.85em] ${
              darkMode
                ? "bg-white/[0.08] text-fuchsia-300"
                : "bg-violet-50 text-violet-700"
            }`}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
    });
  };

  // ============ FUNCTION: formatText() - Parse markdown and code blocks ============
  const formatText = (text) => {
    const lines = text.split("\n");
    const elements = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // ========== DETECT CODE BLOCKS (```language) ==========
      if (trimmed.startsWith("```")) {
        const language = trimmed.slice(3).trim() || "text";
        const codeLines = [];
        i++;

        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }

        elements.push(
          <CodeBlock
            key={`code-${i}`}
            language={language}
            code={codeLines.join("\n")}
            darkMode={darkMode}
          />
        );
        i++;
        continue;
      }

      // ========== HEADINGS (#, ##, ### or a standalone **bold** line) ==========
      const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
      const boldHeading =
        /^\*\*[^*]+\*\*$/.test(trimmed) && trimmed.length > 4;
      if (headingMatch || boldHeading) {
        const headingText = headingMatch
          ? headingMatch[2]
          : trimmed.replace(/^\*\*|\*\*$/g, "");
        const level = headingMatch ? headingMatch[1].length : 2;
        const HeadingTag = level === 1 ? "h2" : level === 2 ? "h3" : "h4";
        elements.push(
          <HeadingTag
            key={`heading-${i}`}
            className={`mb-2.5 mt-6 font-bold tracking-tight first:mt-0 ${
              level === 1 ? "text-xl" : "text-[17px]"
            } ${darkMode ? "text-white" : "text-zinc-900"}`}
          >
            {renderInline(headingText, `heading-${i}`)}
          </HeadingTag>
        );
        i++;
        continue;
      }

      // ========== BULLET POINTS (- or *) ==========
      if (/^[-*]\s+/.test(trimmed)) {
        const bulletText = trimmed.replace(/^[-*]\s+/, "");
        elements.push(
          <div key={`bullet-${i}`} className="mb-1.5 flex gap-2.5 pl-1">
            <span
              aria-hidden
              className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500"
            />
            <p className={`leading-relaxed ${bodyText}`}>
              {renderInline(bulletText, `bullet-${i}`)}
            </p>
          </div>
        );
        i++;
        continue;
      }

      // ========== NUMBERED LISTS (1. 2. etc.) ==========
      const numberMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numberMatch) {
        elements.push(
          <div key={`number-${i}`} className="mb-1.5 flex gap-2.5 pl-1">
            <span
              aria-hidden
              className={`shrink-0 font-semibold tabular-nums ${
                darkMode ? "text-violet-300" : "text-violet-600"
              }`}
            >
              {numberMatch[1]}.
            </span>
            <p className={`leading-relaxed ${bodyText}`}>
              {renderInline(numberMatch[2], `number-${i}`)}
            </p>
          </div>
        );
        i++;
        continue;
      }

      // ========== REGULAR TEXT ==========
      if (trimmed) {
        elements.push(
          <p key={`text-${i}`} className={`mb-3 leading-[1.75] ${bodyText}`}>
            {renderInline(line, `text-${i}`)}
          </p>
        );
      }

      i++;
    }

    return elements;
  };

  // ============ RENDER: EMPTY STATE ============
  if (!response && !err) return null;

  // ============ RENDER: ERROR MESSAGE ============
  if (err) {
    return (
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed ${
          darkMode
            ? "border-red-500/30 bg-red-500/10 text-red-300"
            : "border-red-200 bg-red-50 text-red-700"
        }`}
        role="alert"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-0.5 shrink-0"
          aria-hidden
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{err}</p>
      </div>
    );
  }

  // ============ RENDER: AI RESPONSE WITH STREAMING ANIMATION ============
  return (
    <div className="text-[15px]">
      {formatText(displayedText)}

      {/* CURSOR ANIMATION - Shows while streaming */}
      {isStreaming && (
        <span
          aria-hidden
          className={`ml-1 inline-block h-4 w-[7px] animate-pulse rounded-[2px] align-text-bottom ${
            darkMode ? "bg-zinc-200" : "bg-zinc-800"
          }`}
        />
      )}
    </div>
  );
}
