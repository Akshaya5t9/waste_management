import { useState } from "react";
import { askAssistant } from "../lib/aiEngine";

const SUGGESTIONS = [
  "What can I do with 500 kg of coconut shells?",
  "What's sawdust used for?",
  "Who buys broken tiles?",
  "How does pickup pricing work?",
  "How does negotiation work?",
];

export default function Assistant() {
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Ask me about any material and I'll suggest reuse paths and likely buyers — or ask how pickup and negotiation work on the platform. Try a prompt below, or type your own.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);

  function send(text) {
    const q = text ?? draft;
    if (!q.trim()) return;
    setMessages((m) => [...m, { from: "me", text: q }]);
    setDraft("");
    setThinking(true);
    setTimeout(() => {
      setMessages((m) => [...m, { from: "bot", text: askAssistant(q) }]);
      setThinking(false);
    }, 500);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="label text-[10px] text-teal">Assistant</div>
      <h1 className="disp mt-2 text-3xl font-bold text-bone md:text-4xl">Ask about a material</h1>
      <p className="mt-3 text-bone2">
        A rule-based assistant tuned on every material in this marketplace. Swap in a hosted LLM
        later without changing this UI — see the README for the hook point.
      </p>

      <div className="card mt-8">
        <div className="max-h-[50vh] space-y-3 overflow-y-auto p-5 scrollbar-thin">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-lg px-4 py-2.5 text-sm ${
                m.from === "me" ? "ml-auto bg-accent text-ink" : "bg-panel2 text-bone"
              }`}
            >
              {m.text}
            </div>
          ))}
          {thinking && (
            <div className="max-w-[60%] rounded-lg bg-panel2 px-4 py-2.5 text-sm text-bone2">
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bone2" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bone2 [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bone2 [animation-delay:300ms]" />
              </span>
            </div>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2 border-t border-rule p-4"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. What can I do with 500 kg of coconut shells?"
            className="input flex-1"
          />
          <button className="btn-primary">Ask</button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="label rounded-md border border-rule px-3 py-1.5 text-[10px] text-bone2 transition-colors hover:border-accent hover:text-accent"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
