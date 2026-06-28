import { useState, useEffect } from "react";
import { getTranslation } from "@/src/lib/translation";

interface TranslatedTextProps {
  /** The original English text to translate. */
  text: string;
  /** The target language name (e.g., "Hindi", "Tamil", etc.) */
  language: string;
  /** Optional extra classes */
  className?: string;
  /** If true, renders a subtle dot indicating this text is an AI translation */
  showAIBadge?: boolean;
}

export default function TranslatedText({
  text,
  language,
  className = "",
  showAIBadge = false
}: TranslatedTextProps) {
  const [displayedText, setDisplayedText] = useState(text);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!text || !language || language.toLowerCase() === "english") {
      setDisplayedText(text);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    getTranslation(text, language).then((translated) => {
      if (active) {
        setDisplayedText(translated);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [text, language]);

  const isTranslated = language.toLowerCase() !== "english" && displayedText !== text;

  return (
    <span className={`transition-all duration-300 ${loading ? "opacity-75 relative after:absolute after:inset-y-0 after:left-0 after:w-full after:bg-indigo-500/10 after:animate-pulse after:rounded-xs" : ""} ${className}`}>
      {displayedText}
      {isTranslated && showAIBadge && !loading && (
        <span
          title={`Automatically translated into ${language} by Gemini AI`}
          className="inline-flex items-center ml-1.5 px-1 py-0.5 rounded-sm bg-indigo-50 dark:bg-indigo-950 text-[8px] font-black tracking-normal text-indigo-500 uppercase select-none border border-indigo-200/20"
        >
          {language.slice(0, 3)} ✦ AI
        </span>
      )}
    </span>
  );
}
