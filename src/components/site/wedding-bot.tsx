"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  findKBEntry,
  searchKB,
  suggestionsByCategory,
  type KBEntry,
} from "@/lib/wedding-kb";

type Msg =
  | { role: "bot"; kind: "text"; content: string; suggestions?: string[] }
  | { role: "bot"; kind: "entry"; entry: KBEntry }
  | { role: "user"; content: string };

const GREETING: Msg = {
  role: "bot",
  kind: "text",
  content:
    "你好！我是 WeddingDoor 的婚禮小幫手 ✦\n可以問我台灣婚禮的習俗、禁忌、紅包行情、流程、桌位等問題。\n\n點下面的題目開始，或直接打字問。",
};

export function WeddingBot() {
  const [open, setOpen] = useState(false);
  const [bumped, setBumped] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const groups = suggestionsByCategory();

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 50);
      return () => clearTimeout(t);
    }
  }, [messages, open, thinking]);

  // 首次浮現時，3 秒後輕輕「彈一下」吸引注意（只 bump 一次 / session）
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("wd_bot_bumped")) return;
    const t = setTimeout(() => {
      setBumped(true);
      sessionStorage.setItem("wd_bot_bumped", "1");
      setTimeout(() => setBumped(false), 2000);
    }, 5000);
    return () => clearTimeout(t);
  }, []);

  function ask(query: string, entryId?: string) {
    const q = query.trim();
    if (!q && !entryId) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: q || "..." }]);
    setThinking(true);

    setTimeout(() => {
      const responses: Msg[] = [];
      const entry = entryId ? findKBEntry(entryId) : null;
      if (entry) {
        responses.push({ role: "bot", kind: "entry", entry });
      } else {
        const hits = searchKB(q, 3);
        if (hits.length === 0) {
          responses.push({
            role: "bot",
            kind: "text",
            content:
              "嗯…我還沒收錄這個問題的答案。可以試試問我這些方向：",
            suggestions: [
              "六禮 / 十二禮是什麼？",
              "紅包要包多少？",
              "孕婦可以參加婚禮嗎？",
              "結婚當天流程？",
            ],
          });
        } else if (hits.length === 1 || hits[0].score >= 10) {
          responses.push({ role: "bot", kind: "entry", entry: hits[0].entry });
          if (hits.length > 1) {
            responses.push({
              role: "bot",
              kind: "text",
              content: "你可能也想看：",
              suggestions: hits.slice(1).map((h) => h.entry.topic),
            });
          }
        } else {
          // 多個近似結果 → 讓使用者挑
          responses.push({
            role: "bot",
            kind: "text",
            content: "找到幾個相關話題，你想看哪一個？",
            suggestions: hits.map((h) => h.entry.topic),
          });
        }
      }
      setMessages((prev) => [...prev, ...responses]);
      setThinking(false);
    }, 350 + Math.random() * 350);
  }

  function reset() {
    setMessages([GREETING]);
  }

  return (
    <>
      {/* Floating bubble */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "關閉婚禮小幫手" : "打開婚禮小幫手"}
        className={cn(
          "fixed z-50 bottom-5 right-5 w-14 h-14 rounded-full shadow-lg bg-rouge text-white flex items-center justify-center hover:bg-rouge-deep active:scale-95 transition-all",
          bumped && "wd-bot-bump",
        )}
      >
        {open ? (
          <span aria-hidden className="text-2xl leading-none">×</span>
        ) : (
          <span aria-hidden className="font-serif text-xl leading-none">囍</span>
        )}
        {!open && (
          <span
            className="absolute top-0 right-0 w-3 h-3 rounded-full bg-gold border-2 border-paper animate-pulse"
            aria-hidden
          />
        )}
      </button>

      {/* Panel */}
      <div
        className={cn(
          "fixed z-50 bottom-24 right-5 origin-bottom-right transition-all",
          open
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-95 pointer-events-none",
        )}
        role="dialog"
        aria-label="婚禮小幫手"
        aria-hidden={!open}
      >
        <div className="w-[22rem] max-w-[calc(100vw-2.5rem)] h-[32rem] max-h-[calc(100vh-7rem)] bg-paper rounded-2xl shadow-2xl border border-line flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-gradient-to-br from-rouge-tint to-paper">
            <span className="w-9 h-9 rounded-full bg-rouge text-paper flex items-center justify-center font-serif">
              囍
            </span>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm leading-tight">婚禮小幫手</div>
              <div className="text-[10.5px] text-ink-soft leading-tight mt-0.5">
                台灣婚禮習俗 / 禁忌 / 紅包行情 速查
              </div>
            </div>
            <button
              type="button"
              onClick={reset}
              className="text-[11px] text-ink-soft hover:text-rouge"
              title="重新開始"
            >
              重新開始
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            {messages.map((m, i) => (
              <MessageBubble key={i} msg={m} onPick={(q, id) => ask(q, id)} />
            ))}
            {thinking && (
              <div className="flex items-end gap-1.5">
                <span className="w-7 h-7 flex-shrink-0 rounded-full bg-rouge-soft text-rouge-deep text-xs flex items-center justify-center font-serif">
                  囍
                </span>
                <div className="bg-paper-deep text-ink-soft rounded-2xl rounded-bl-md px-3 py-2 text-xs flex gap-1">
                  <span className="wd-bot-dot" />
                  <span className="wd-bot-dot" />
                  <span className="wd-bot-dot" />
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="pt-2 space-y-2.5">
                {groups.map((g) => (
                  <div key={g.category}>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-ink-mute mb-1.5 px-1">
                      {g.category}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {g.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => ask(item.topic, item.id)}
                          className="text-[11.5px] px-2.5 py-1 rounded-full bg-paper-deep text-ink-soft hover:bg-rouge-tint hover:text-rouge-deep transition-colors"
                        >
                          {item.topic}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="border-t border-line p-2.5 flex gap-2 bg-paper"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="例：聘金行情？孕婦能參加嗎？"
              className="flex-1 bg-paper-deep/40 border border-line rounded-full px-3 py-1.5 text-sm outline-none focus:border-rouge"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="px-3 py-1.5 rounded-full bg-rouge text-paper text-sm disabled:opacity-40 hover:bg-rouge-deep transition-colors"
              aria-label="送出"
            >
              送出
            </button>
          </form>

          <div className="text-[9.5px] text-ink-mute text-center pb-2 px-3 leading-tight">
            * 內容由 WeddingDoor 編輯團隊整理，僅供參考，不取代家族長輩 / 擇日師意見。
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────────── Message bubbles ─────────────── */

function MessageBubble({
  msg,
  onPick,
}: {
  msg: Msg;
  onPick: (text: string, id?: string) => void;
}) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] bg-rouge text-paper rounded-2xl rounded-br-md px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap">
          {msg.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-1.5">
      <span className="w-7 h-7 flex-shrink-0 rounded-full bg-rouge-soft text-rouge-deep text-xs flex items-center justify-center font-serif">
        囍
      </span>
      <div className="max-w-[85%] space-y-1.5">
        {msg.kind === "entry" ? (
          <EntryCard entry={msg.entry} onPick={onPick} />
        ) : (
          <>
            <div className="bg-paper-deep text-ink rounded-2xl rounded-bl-md px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap">
              {msg.content}
            </div>
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {msg.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onPick(s)}
                    className="text-[11.5px] px-2.5 py-1 rounded-full bg-paper border border-line text-ink-soft hover:bg-rouge-tint hover:border-rouge-soft hover:text-rouge-deep transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function EntryCard({
  entry,
  onPick,
}: {
  entry: KBEntry;
  onPick: (text: string, id?: string) => void;
}) {
  return (
    <div className="bg-paper-deep text-ink rounded-2xl rounded-bl-md px-3 py-2.5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-rouge mb-1">
        {entry.category}
      </div>
      <div className="font-medium text-[13px] mb-1.5 leading-snug">
        {entry.topic}
      </div>
      <div className="text-[12.5px] leading-relaxed text-ink-soft whitespace-pre-wrap">
        {entry.answer}
      </div>
      {entry.related && entry.related.length > 0 && (
        <div className="mt-2.5 pt-2.5 border-t border-line-soft">
          <div className="text-[10.5px] text-ink-mute mb-1.5">相關話題：</div>
          <div className="flex flex-wrap gap-1.5">
            {entry.related.map((id) => {
              const r = findKBEntry(id);
              if (!r) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onPick(r.topic, r.id)}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-paper border border-line text-ink-soft hover:bg-rouge-tint hover:border-rouge-soft hover:text-rouge-deep transition-colors"
                >
                  {r.topic}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
