import { useState } from "react";
import { Terminal, Cpu, Play, Copy, Check, Server, FileCode, Search, RefreshCw, Send, ArrowRight } from "lucide-react";

interface EndpointInfo {
  method: "GET" | "POST";
  path: string;
  description: string;
  params: { name: string; type: string; defaultVal: string; description: string; required: boolean }[];
  defaultPayload?: string;
}

export default function APIExplorer() {
  const [selectedEndpointIdx, setSelectedEndpointIdx] = useState<number>(0);
  const [payloadInputs, setPayloadInputs] = useState<Record<string, string>>({
    // translate
    text: "Please fix the dark streetlights in Shivajinagar Park as soon as possible. It is unsafe at night.",
    targetLanguage: "Hindi",
    // chat
    message: "What is the status of the Silk Board sewage leak?",
    language: "English",
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [responseData, setResponseData] = useState<any>(null);

  const endpoints: EndpointInfo[] = [
    {
      method: "GET",
      path: "/api/reports",
      description: "Retrieve all active civic reports, complete with geolocations, hazard severity priority rankings, community verification tallies, and active municipal resolution notes.",
      params: []
    },
    {
      method: "GET",
      path: "/api/predictions",
      description: "Request the Smart LLM Predictive engine to perform cluster analysis of reports and predict subsequent urban hazards like drainage collapses, dark zones, or asphalt decay.",
      params: []
    },
    {
      method: "POST",
      path: "/api/chat",
      description: "Interact with 'Helper Hero', the official Gemini-grounded civic assistance bot. It automatically translates responses to the user's preferred language localizations.",
      params: [
        { name: "message", type: "string", defaultVal: "What is the status of the Silk Board sewage leak?", description: "The message text to send.", required: true },
        { name: "language", type: "string", defaultVal: "English", description: "Preferred response language translation name.", required: false }
      ],
      defaultPayload: JSON.stringify({ message: "What is the status of the Silk Board sewage leak?", language: "English" }, null, 2)
    },
    {
      method: "POST",
      path: "/api/translate",
      description: "Harness the Gemini LLM translation endpoint directly to translate any unstructured paragraph of text beautifully into any local language (e.g. Hindi, Bengali, Kannada, Russian, etc).",
      params: [
        { name: "text", type: "string", defaultVal: "Please fix the dark streetlights in Shivajinagar Park as soon as possible. It is unsafe at night.", description: "The content text to translate.", required: true },
        { name: "targetLanguage", type: "string", defaultVal: "Hindi", description: "The target language name (e.g. Hindi, Spanish, Marathi).", required: true }
      ],
      defaultPayload: JSON.stringify({ text: "Please fix the dark streetlights in Shivajinagar Park.", targetLanguage: "Hindi" }, null, 2)
    }
  ];

  const currentEndpoint = endpoints[selectedEndpointIdx];

  const handleInputChange = (key: string, val: string) => {
    setPayloadInputs(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const executeRequest = async () => {
    setLoading(true);
    setResponseStatus(null);
    setResponseHeaders({});
    setResponseData(null);

    // Build requests
    let url = currentEndpoint.path;
    let options: RequestInit = {
      method: currentEndpoint.method,
      headers: {
        "Content-Type": "application/json"
      }
    };

    if (currentEndpoint.method === "POST") {
      const payload: Record<string, string> = {};
      currentEndpoint.params.forEach(p => {
        payload[p.name] = payloadInputs[p.name] !== undefined ? payloadInputs[p.name] : p.defaultVal;
      });
      options.body = JSON.stringify(payload);
    }

    try {
      const res = await fetch(url, options);
      setResponseStatus(res.status);
      
      const headersObj: Record<string, string> = {};
      res.headers.forEach((value, name) => {
        headersObj[name] = value;
      });
      setResponseHeaders(headersObj);

      const data = await res.json();
      setResponseData(data);
    } catch (err: any) {
      setResponseData({ error: err.message || "Failed to contact local API server." });
      setResponseStatus(500);
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = () => {
    if (!responseData) return;
    navigator.clipboard.writeText(JSON.stringify(responseData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="api-explorer-section" className="bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Terminal className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white">API Preview & Sandbox</h3>
              <p className="text-[11px] text-slate-500 font-medium">Test other active endpoints and query raw JSON outputs from the local backend in real-time.</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-lg border border-emerald-100 dark:border-emerald-900/40">
            <Server className="w-3 h-3" /> LIVE STATUS: ONLINE
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left Side: Endpoints Navigation List */}
        <div className="lg:col-span-4 space-y-2.5">
          <p className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">Available Endpoints</p>
          <div className="space-y-1.5">
            {endpoints.map((ep, idx) => {
              const isSelected = selectedEndpointIdx === idx;
              return (
                <button
                  key={ep.path}
                  onClick={() => {
                    setSelectedEndpointIdx(idx);
                    setResponseData(null);
                    setResponseStatus(null);
                  }}
                  className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-md dark:bg-indigo-600"
                      : "bg-slate-50 border-slate-150 hover:bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:border-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                      ep.method === "GET"
                        ? isSelected ? "bg-white text-indigo-600" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400"
                        : isSelected ? "bg-white text-indigo-600" : "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-400"
                    }`}>
                      {ep.method}
                    </span>
                    <span className="font-mono text-xs font-bold truncate leading-none">{ep.path}</span>
                  </div>
                  <p className={`text-[10.5px] line-clamp-2 ${isSelected ? "text-indigo-100" : "text-slate-500 dark:text-slate-400"}`}>
                    {ep.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Try It Out & Sandbox Payload Output */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Configure Query Payload</h4>
              </div>
              <button
                onClick={executeRequest}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm ml-auto"
              >
                {loading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                {loading ? "Requesting..." : "Send Request"}
              </button>
            </div>

            {/* Input fields based on params */}
            {currentEndpoint.params.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">This is a parameterless GET query. No body input parameters are required.</p>
            ) : (
              <div className="space-y-3">
                {currentEndpoint.params.map(p => (
                  <div key={p.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                        {p.name} <span className="text-red-500">{p.required ? "*" : ""}</span>
                      </span>
                      <span className="text-slate-450 dark:text-slate-500 text-[10px] font-medium">{p.type}</span>
                    </div>
                    {p.name === "text" || p.name === "message" ? (
                      <textarea
                        value={payloadInputs[p.name] !== undefined ? payloadInputs[p.name] : p.defaultVal}
                        onChange={(e) => handleInputChange(p.name, e.target.value)}
                        className="w-full text-xs p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        rows={2}
                      />
                    ) : (
                      <input
                        type="text"
                        value={payloadInputs[p.name] !== undefined ? payloadInputs[p.name] : p.defaultVal}
                        onChange={(e) => handleInputChange(p.name, e.target.value)}
                        className="w-full text-xs p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    )}
                    <span className="text-[10px] text-slate-450 dark:text-slate-500">{p.description}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Response Console Box */}
          <div className="flex-1 flex flex-col border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-950 text-slate-300 min-h-[250px]">
            <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <FileCode className="w-3.5 h-3.5 text-indigo-400" /> Output Console
              </div>
              <div className="flex items-center gap-3">
                {responseStatus !== null && (
                  <span className={`text-[10px] font-mono font-black ${
                    responseStatus >= 200 && responseStatus < 300 ? "text-emerald-400" : "text-rose-400"
                  }`}>
                    HTTP {responseStatus} {responseStatus === 200 || responseStatus === 201 ? "OK" : ""}
                  </span>
                )}
                {responseData && (
                  <button
                    onClick={copyResponse}
                    className="p-1 rounded text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Copy full JSON payload response"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto max-h-[350px] font-mono text-[11px] leading-relaxed custom-code-scrollbar text-slate-200 select-all">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center gap-3 py-6 text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                  <span className="text-xs">Invoking live backend API server. Waiting for JSON response...</span>
                </div>
              ) : responseData ? (
                <pre>{JSON.stringify(responseData, null, 2)}</pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-2 py-8 text-slate-500 italic text-center select-none">
                  <Cpu className="w-7 h-7 text-slate-700 mb-1" />
                  <span>Click "Send Request" to trigger a backend call and preview real-time JSON responses.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
