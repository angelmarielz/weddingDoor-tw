"use client";

import { useMemo } from "react";

import { cn } from "@/lib/utils";

/* ─── Lightweight markdown preview for ordinary notes ───────── */

export function MarkdownPreview({ text }: { text: string }) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  if (blocks.length === 0) {
    return (
      <div className={cn("text-sm text-ink-mute italic py-4")}>
        （這則筆記是空的 — 切到「編輯」開始寫）
      </div>
    );
  }
  return (
    <div className={cn("space-y-3 text-[15px] leading-[1.85] text-ink")}>
      {blocks.map((b, i) => renderBlock(b, i))}
    </div>
  );
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "ol"; items: string[] }
  | { kind: "ul"; items: string[] }
  | { kind: "h"; level: 2 | 3; text: string };

function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: Block[] = [];
  let buf: string[] = [];

  const flushP = () => {
    const text = buf.join(" ").trim();
    if (text) out.push({ kind: "p", text });
    buf = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      flushP();
      continue;
    }
    // headings
    const h = /^(#{2,3})\s+(.+)$/.exec(line);
    if (h) {
      flushP();
      out.push({ kind: "h", level: (h[1].length as 2 | 3), text: h[2] });
      continue;
    }
    // ordered list
    if (/^\d+\.\s+/.test(line)) {
      flushP();
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      i--;
      out.push({ kind: "ol", items });
      continue;
    }
    // unordered list
    if (/^[-*]\s+/.test(line)) {
      flushP();
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      i--;
      out.push({ kind: "ul", items });
      continue;
    }
    buf.push(line);
  }
  flushP();
  return out;
}

function renderBlock(b: Block, i: number) {
  if (b.kind === "h") {
    if (b.level === 2)
      return (
        <h3 key={i} className="font-serif text-xl text-ink mt-4 mb-1">
          {renderInline(b.text)}
        </h3>
      );
    return (
      <h4 key={i} className="font-medium text-base text-ink mt-3 mb-1">
        {renderInline(b.text)}
      </h4>
    );
  }
  if (b.kind === "ol") {
    return (
      <ol key={i} className="list-decimal pl-5 space-y-1 marker:text-rouge marker:font-medium">
        {b.items.map((it, j) => (
          <li key={j}>{renderInline(it)}</li>
        ))}
      </ol>
    );
  }
  if (b.kind === "ul") {
    return (
      <ul key={i} className="list-disc pl-5 space-y-1 marker:text-rouge">
        {b.items.map((it, j) => (
          <li key={j}>{renderInline(it)}</li>
        ))}
      </ul>
    );
  }
  return (
    <p key={i} className="whitespace-pre-wrap">
      {renderInline(b.text)}
    </p>
  );
}

/** Inline parser: **bold** + automatic linkification. */
function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  // First split by **bold**
  const boldRx = /\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = boldRx.exec(text)) !== null) {
    if (m.index > last) parts.push(linkify(text.slice(last, m.index), k++));
    parts.push(
      <strong key={`b${k++}`} className="font-semibold text-ink">
        {m[1]}
      </strong>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(linkify(text.slice(last), k++));
  return parts;
}

function linkify(text: string, key: number): React.ReactNode {
  const rx = /https?:\/\/[^\s)]+/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = rx.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a
        key={`l${key}-${k++}`}
        href={m[0]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-rouge underline decoration-rouge/40 hover:decoration-rouge"
      >
        {m[0]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.length === 1 ? out[0] : <span key={`s${key}`}>{out}</span>;
}
