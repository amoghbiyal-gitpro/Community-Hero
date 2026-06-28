import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, User, Loader2, Bot } from "lucide-react";
import TranslatedText from "./TranslatedText";

interface Message {
  text: string;
  sender: "user" | "bot";
}

interface CivicChatBotProps {
  language: string;
}

export default function CivicChatBot({ language }: CivicChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Hi! I'm Helper Hero, your AI neighborhood coordinator. Ask me anything about reporting potholes, city responses, active local issues, or how to level up your badges!",
      sender: "bot"
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const QUICK_PROMPTS = [
    "How do I verify a local report?",
    "Show active issues in Oakland Hills",
    "What badges can I earn?",
    "Suggest safety improvement projects"
  ];

  // reset messages translation or adjust if language shifts
  useEffect(() => {
    // If the language changes, we can reset our starting welcoming message so it aligns instantly!
    setMessages([
      {
        text: "Hi! I'm Helper Hero, your AI neighborhood coordinator. Ask me anything about reporting potholes, city responses, active local issues, or how to level up your badges!",
        sender: "bot"
      }
    ]);
  }, [language]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = { text: textToSend, sender: "user" };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend, language })
      });

      if (!response.ok) {
        throw new Error("Could not connect to Chat server.");
      }

      const data = await response.json();
      setMessages(prev => [...prev, { text: data.text, sender: "bot" }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, { text: "I'm having trouble connecting to municipal servers right now, but feel free to upvote and report issues directly on the screen!", sender: "bot" }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full text-slate-800 dark:text-slate-100">
      
      {/* Bot Chat Header */}
      <div className="bg-linear-to-r from-indigo-900 to-indigo-950 p-4 shrink-0 flex items-center justify-between text-white border-b border-b-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 bg-indigo-500/20 border border-indigo-400/30 rounded-xl flex items-center justify-center text-indigo-300">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold leading-none select-none flex items-center gap-1">
              <TranslatedText text="Helper Hero Chatbot" language={language} />
              <span className="bg-emerald-500 rounded-full w-1.5 h-1.5 animate-pulse inline-block"></span>
            </h4>
            <p className="text-[10px] text-indigo-300 select-none">
              <TranslatedText text="AI Neighborhood Coordinator" language={language} /> • <TranslatedText text="Online" language={language} />
            </p>
          </div>
        </div>

        <span className="text-[9px] bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 uppercase font-black tracking-widest px-1.5 py-0.5 rounded-md">
          Gemini 3.5
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[365px] bg-slate-50/50 dark:bg-slate-950/20">
        {messages.map((msg, index) => {
          const isBot = msg.sender === "bot";
          return (
            <div
              key={index}
              className={`flex items-start gap-2.5 max-w-[85%] ${isBot ? "self-start text-left" : "self-end flex-row-reverse text-right ml-auto"}`}
            >
              <div className={`w-6 h-6 rounded-md shrink-0 flex items-center justify-center text-[10px] uppercase font-black ${
                isBot 
                  ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400" 
                  : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}>
                {isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              </div>
              <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                isBot
                  ? "bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow-3xs text-slate-800 dark:text-slate-200"
                  : "bg-indigo-600 text-white shadow-2xs"
              }`}>
                {/* Dynamically translate welcoming static strings for bots, otherwise display raw values as generated natively on backend by Gemini */}
                {isBot && index === 0 ? (
                  <TranslatedText text={msg.text} language={language} showAIBadge />
                ) : (
                  msg.text
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-2.5 max-w-[85%] border-none">
            <div className="w-6 h-6 rounded-md shrink-0 flex items-center justify-center bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl text-xs text-slate-400 shadow-3xs flex items-center gap-1.5 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-pink-500" />
              <TranslatedText text="Thinking..." language={language} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-white dark:bg-slate-900 border-t border-t-slate-100 dark:border-t-slate-800 flex gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar scroll-smooth select-none shrink-0 scrollbar-none">
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="text-[10px] px-2.5 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-205 border border-slate-200/60 dark:border-slate-700 rounded-full transition-all shrink-0 font-medium cursor-pointer"
          >
            <TranslatedText text={prompt} language={language} />
          </button>
        ))}
      </div>

      {/* Message input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 bg-white dark:bg-slate-900 border-t border-t-slate-100 dark:border-t-slate-800 flex gap-2 shrink-0 border-r-0 border-l-0 border-b-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Helper Hero..."
          className="flex-1 px-3 py-2 text-xs border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 hover:bg-slate-50 focus:bg-white dark:bg-slate-950 dark:hover:bg-slate-950 dark:focus:bg-slate-950 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-850 dark:text-slate-100"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 p-2 text-white rounded-xl transition-all shadow-2xs font-bold shrink-0 flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
