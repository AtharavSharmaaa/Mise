import { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  ChefHat,
  Sparkles,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import {
  askChefAssistant,
  getSavedApiKey,
  saveApiKey,
} from '../utils/geminiChef';

const QUICK_PROMPTS = [
  'What can I substitute if I am out of an ingredient?',
  'How do I avoid overcooking or burning this?',
  'How can I boost flavor without adding much time?',
  'I made it too salty / watery—how do I fix it?',
];

export default function KitchenChatModal({
  isOpen,
  onClose,
  activeRecipe = null,
  scale = 1,
}) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        'Hey! Ask me for ingredient swaps, pan heat tips, timing tweaks, or quick saves if something goes sideways on the stove.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyDraft, setKeyDraft] = useState(() => getSavedApiKey());

  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setKeyDraft(getSavedApiKey());
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSaveKey = (e) => {
    e.preventDefault();
    saveApiKey(keyDraft);
    setError('');
    setShowKeyBox(false);
  };

  const sendMessage = async (textToSend) => {
    const trimmed = String(textToSend || '').trim();
    if (!trimmed || isLoading) return;

    setError('');
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const apiMessages = nextHistory.filter((m) => m.id !== 'welcome-1');
      const reply = await askChefAssistant({
        messages: apiMessages,
        activeRecipe,
        scale,
        apiKeyOverride: keyDraft,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
        },
      ]);
    } catch (err) {
      setError(err.message || 'Failed to reach Sous Chef AI.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#140F0C]/70 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DDD0] bg-[#FAF6F0] shadow-2xl sm:h- 160 sm:rounded-3xl dark:border-[#322923] dark:bg-[#181310]">
        <header className="flex items-center justify-between gap-2 border-b border-[#E6DDD0] bg-[#FFFDF9] px-4 py-3.5 dark:border-[#322923] dark:bg-[#231D19]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3D7A57]/15 text-[#2E6244] dark:bg-[#58A377]/20 dark:text-[#7CD09E]">
              <ChefHat className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-[#1E1915] dark:text-[#F5EFE6]">
                Sous Chef AI
              </h2>
              <p className="text-[11px] text-[#7D7064] dark:text-[#9A8C7E]">
                {activeRecipe
                  ? `Context: ${activeRecipe.title} (${scale}x)`
                  : 'General kitchen & ingredient help'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowKeyBox((prev) => !prev)}
              title="API Key Settings"
              aria-label="API Key Settings"
              className={`rounded-xl p-2 transition ${
                showKeyBox
                  ? 'bg-[#C85A17] text-white dark:bg-[#E87A35] dark:text-[#181310]'
                  : 'text-[#6E6257] hover:bg-[#F4ECE1] dark:text-[#A89B8E] dark:hover:bg-[#2E2621]'
              }`}
            >
              <KeyRound className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Sous Chef AI"
              className="rounded-xl p-2 text-[#8A7D70] transition hover:bg-[#F4ECE1] hover:text-[#1E1915] dark:hover:bg-[#2E2621] dark:hover:text-[#F5EFE6]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {showKeyBox && (
          <form
            onSubmit={handleSaveKey}
            className="border-b border-[#E6DDD0] bg-[#F6EFE4] px-4 py-3 dark:border-[#322923] dark:bg-[#221C18]"
          >
            <label className="mb-1 block text-[11px] font-bold tracking-wider text-[#5E5247] uppercase dark:text-[#C5B8AA]">
              Gemini API Key (or set VITE_GEMINI_API_KEY in .env)
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="AIza..."
                className="flex-1 rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3 py-1.5 font-mono text-xs text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#181310] dark:text-[#F5EFE6]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#C85A17] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B24E12] dark:bg-[#E87A35] dark:text-[#181310]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#C85A17] text-white shadow-2xs dark:bg-[#E87A35] dark:text-[#181310]'
                      : 'border border-[#E6DDD0] bg-[#FFFDF9] text-[#26201B] shadow-2xs dark:border-[#322923] dark:bg-[#231D19] dark:text-[#EAE1D5]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] px-3.5 py-2.5 text-xs font-medium text-[#7D7064] dark:border-[#322923] dark:bg-[#231D19] dark:text-[#A89B8E]">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#C85A17] dark:text-[#E87A35]" />
                Sous Chef is thinking...
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-[#E6DDD0] bg-[#FFFDF9] px-3.5 pt-2.5 pb-3.5 dark:border-[#322923] dark:bg-[#231D19]">
          <div className="no-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-[#E6DDD0] bg-[#FAF6F0] px-3 py-1 text-[11px] font-medium text-[#5E5247] transition hover:border-[#C85A17]/50 hover:text-[#C85A17] dark:border-[#3A3029] dark:bg-[#1B1613] dark:text-[#C5B8AA] dark:hover:text-[#E87A35]"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about swaps, heat, timing, or fixes..."
              className="flex-1 rounded-xl border border-[#DFD4C5] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#1E1915] placeholder:text-[#9C8E80] focus:border-[#C85A17] focus:bg-[#FFFDF9] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#181310] dark:text-[#F5EFE6] dark:placeholder:text-[#6E6257]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C85A17] text-white transition hover:bg-[#B24E12] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#E87A35] dark:text-[#181310] dark:hover:bg-[#F28B49]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}