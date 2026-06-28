import { useState, useEffect } from "react";
import { PredictiveInsight } from "@/src/types";
import { Brain, Sparkles, Send, ShieldAlert, Check, Loader2 } from "lucide-react";
import TranslatedText from "./TranslatedText";

interface PredictiveAIPanelProps {
  lastReportUpdateTime: string;
  language: string;
}

export default function PredictiveAIPanel({ lastReportUpdateTime, language }: PredictiveAIPanelProps) {
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionDone, setActionDone] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  // Fetch predictive insights from backend API
  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/predictions");
      if (!response.ok) {
        throw new Error("Failed to load predictive insights from the server.");
      }
      const data = await response.json();
      setInsights(data);
    } catch (err: any) {
      console.error("Error loading predictions:", err);
      setError(err.message || "Something went wrong loading AI insights.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [lastReportUpdateTime]);

  const handleDeployProposal = (index: number) => {
    setActionDone(prev => ({ ...prev, [index]: true }));
    setTimeout(() => {
      // Clear after 4 seconds
      setActionDone(prev => ({ ...prev, [index]: false }));
    }, 4500);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col h-full select-none text-slate-800 dark:text-slate-100">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-50 flex items-center gap-2">
            <span className="p-1 rounded-lg bg-pink-50 dark:bg-pink-950/40 text-pink-500 dark:text-pink-400">
              <Brain className="w-5 h-5" />
            </span>
            <TranslatedText text="Aurora AI Predictive Insight Engine" language={language} />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            <TranslatedText text="Gemini scans community report patterns to forecast infrastructure hazards & safety risks" language={language} />
          </p>
        </div>

        <button
          onClick={fetchInsights}
          disabled={isLoading}
          className="self-start sm:self-auto px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 text-slate-700 dark:text-slate-300 disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-pink-500" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-pink-500" />
          )}
          <TranslatedText text="Re-Analyze Patterns" language={language} />
        </button>
      </div>

      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-705 dark:text-slate-300 animate-pulse">
              <TranslatedText text="Running advanced spatial analysis via Gemini..." language={language} />
            </p>
            <p className="text-[10px] text-slate-400 max-w-sm">
              <TranslatedText text="Aggregating water reports, electrical lighting outages, and roadway decay clusters..." language={language} />
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-red-500 space-y-2">
          <ShieldAlert className="w-8 h-8" />
          <p className="text-xs font-bold">{error}</p>
          <button
            onClick={fetchInsights}
            className="text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-slate-700 dark:text-slate-300 font-semibold mt-2 cursor-pointer"
          >
            <TranslatedText text="Retry Loading" language={language} />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insights.map((insight, idx) => {
            const isCritical = insight.urgency === "Critical";
            const isWarning = insight.urgency === "Warning";
            const urgencyStyles = isCritical
              ? "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900"
              : isWarning
                ? "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900"
                : "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900";

            return (
              <div
                key={idx}
                className="bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/80 p-4.5 rounded-xl flex flex-col justify-between transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <TranslatedText text={insight.district} language={language} />
                    </span>
                    <span className={`text-[9px] font-bold uppercase tracking-widest border px-1.5 py-0.5 rounded-md ${urgencyStyles}`}>
                      <TranslatedText text={insight.urgency} language={language} />
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-950 dark:text-slate-100">
                      <TranslatedText text={insight.title} language={language} showAIBadge />
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      <TranslatedText text={insight.description} language={language} />
                    </p>
                  </div>

                  <div className="pt-2 border-t border-t-slate-100 dark:border-t-slate-800 space-y-1">
                    <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 uppercase tracking-wider">
                      <TranslatedText text="AI Recommended Corrective Action" language={language} />
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-tight leading-relaxed">
                      <TranslatedText text={insight.recommendedAction} language={language} />
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-t-slate-100 dark:border-t-slate-800 flex items-center justify-between gap-3 text-[11px]">
                  <div className="text-left">
                    <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                      <TranslatedText text="Estimated Impact" language={language} />
                    </p>
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 leading-none mt-0.5">
                      <TranslatedText text={insight.estimatedImpact} language={language} />
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeployProposal(idx)}
                    disabled={actionDone[idx]}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      actionDone[idx]
                        ? "bg-emerald-50 border border-emerald-200 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900"
                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-2xs"
                    }`}
                  >
                    {actionDone[idx] ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <TranslatedText text="Submitted" language={language} />
                      </>
                    ) : (
                      <>
                        <Send className="w-3 h-3" />
                        <TranslatedText text="Deploy Crew" language={language} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* User disclaimer about real data integrations */}
      <div className="mt-4 pt-3.5 border-t border-t-slate-100 dark:border-t-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
        <span>* <TranslatedText text="Spatial forecast models sync dynamically with newly logged neighborhood reports page updates" language={language} /></span>
        <span className="font-semibold text-slate-605 dark:text-slate-300">Powered by Gemini-3.5-Flash</span>
      </div>

    </div>
  );
}
