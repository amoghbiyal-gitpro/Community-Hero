import MunicipalReportUpload from "@/src/components/MunicipalReportUpload";
import { useState, useEffect, FormEvent } from "react";
import { Report, UserProfile } from "@/src/types";
import ReportMap from "@/src/components/ReportMap";
import ImpactDashboard from "@/src/components/ImpactDashboard";
import CivicBadges from "@/src/components/CivicBadges";
import PredictiveAIPanel from "@/src/components/PredictiveAIPanel";
import CivicChatBot from "@/src/components/CivicChatBot";
import APIExplorer from "@/src/components/APIExplorer";
import { APIProvider } from "@vis.gl/react-google-maps";
import LocationPicker from "@/src/components/LocationPicker";
import LanguageSelector from "@/src/components/LanguageSelector";
import TranslatedText from "@/src/components/TranslatedText";
import TranslatedOption from "@/src/components/TranslatedOption";
import { useTheme } from "@/src/lib/useTheme";
import { getFirebaseDb } from "@/src/lib/firebase";
import { doc, runTransaction } from "firebase/firestore";
import {
  MapPin,
  Plus,
  Trophy,
  Activity,
  Bot,
  Sparkles,
  CheckCircle,
  ShieldCheck,
  Grid,
  Info,
  X,
  Sun,
  Moon,
  Monitor,
  Terminal,
  ThumbsUp,
  CheckCircle2,
  ShieldAlert,
  Award,
  TrendingUp,
  BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CivicIssue {
  id: string;
  category: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  title: string;
  description: string;
  location: string;
  upvotes: number;
  status: "Reported" | "In Progress" | "Resolved" | "Verified Fix";
  hasVoted?: boolean;
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const isKeyValid = (key: string) => {
  return typeof key === 'string' && key.startsWith('AIzaSy') && key.length > 20 && !key.toLowerCase().includes('dummy');
};
const hasValidKey = isKeyValid(API_KEY);

const PRESET_PHOTOS = [
  {
    name: "Roadway Pothole",
    url: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&auto=format&fit=crop&q=80"
  },
  {
    name: "Water Main Burst",
    url: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=600&auto=format&fit=crop&q=80"
  },
  {
    name: "Trash Dumping",
    url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80"
  },
  {
    name: "Streetlight Out",
    url: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=600&auto=format&fit=crop&q=80"
  }
];

interface VotingInterfaceProps {
  issue: CivicIssue;
  onVote: (id: string, option: "Verified" | "Needs Verification" | "Inaccurate Location" | "Spam/Duplicate") => void;
  onFlag?: (id: string) => void;
}

export function ProblemVotingInterface({ issue, onVote, onFlag }: VotingInterfaceProps) {
  const isVerifiedFix = issue.status === "Verified Fix";
  const isResolved = issue.status === "Resolved";
  const canVote = issue.status !== "Resolved" && issue.status !== "Verified Fix";

  return (
    <div className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1">
          <ThumbsUp size={12} className={issue.hasVoted ? "fill-sky-500 text-sky-500" : ""} />
          <span>{issue.upvotes} {issue.upvotes === 1 ? "Check" : "Checks"}</span>
        </div>
        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-black uppercase tracking-wider">
          {issue.status}
        </span>
      </div>

      {canVote ? (
        <div className="grid grid-cols-2 gap-1.5 mt-1">
          {(["Verified", "Needs Verification", "Inaccurate Location", "Spam/Duplicate"] as const).map((opt) => (
            <button
              key={opt}
              disabled={issue.hasVoted}
              onClick={(e) => {
                e.stopPropagation();
                onVote(issue.id, opt);
              }}
              className={`px-2 py-1.5 text-[9px] font-black rounded-lg transition-all flex items-center justify-center border ${
                issue.hasVoted
                  ? "bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-700 cursor-not-allowed"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-1.5 mt-1">
          {isResolved && onFlag && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFlag(issue.id);
              }}
              className="w-full py-1.5 text-[10px] font-bold bg-rose-500 hover:bg-rose-600 text-white rounded-lg transition-all flex items-center justify-center gap-1 shadow-sm"
            >
              <ShieldAlert size={12} />
              <span>Flag as Unresolved/Disputed</span>
            </button>
          )}
          {isVerifiedFix && (
            <div className="text-[10px] text-center font-bold text-emerald-500 bg-emerald-500/10 py-1 rounded-lg border border-emerald-500/20 flex items-center justify-center gap-1">
              <CheckCircle2 size={12} />
              <span>✓ Verified Fix (Closed)</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [userLanguage, setUserLanguage] = useState("English");
  const { theme, setTheme } = useTheme();

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"feed" | "dashboard" | "predictive" | "gamification" | "chatbot" | "api">("feed");
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const [showReportForm, setShowReportForm] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDistrict, setFormDistrict] = useState("Bengaluru Urban");
  const [formLat, setFormLat] = useState(12.9716);
  const [formLng, setFormLng] = useState(77.5946);
  const [formLocationName, setFormLocationName] = useState("M.G. Road");
  const [formCity, setFormCity] = useState("Bengaluru");
  const [formPincode, setFormPincode] = useState("560001");
  const [selectedProblemType, setSelectedProblemType] = useState("Severe Road Pothole");
  const [customProblemType, setCustomProblemType] = useState("");
  const [formPresetPhoto, setFormPresetPhoto] = useState(PRESET_PHOTOS[0].url);
  const [formCustomUrl, setFormCustomUrl] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);

  const [showResolveForm, setShowResolveForm] = useState(false);
  const [resolveNote, setResolveNote] = useState("");

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastUpdateTime, setLastUpdateTime] = useState<string>(new Date().toISOString());

  const [citizenPoints, setCitizenPoints] = useState<number>(120);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(["Civic Rookie"]);
  
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile>({
    id: "user-rookie",
    name: "Amogh",
    email: "amoghbiyal@gmail.com",
    avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=Amogh",
    points: 120,
    reportsSubmitted: 1,
    verificationsCompleted: 2,
    badges: ["Civic Rookie"]
  });

  const [issues, setIssues] = useState<CivicIssue[]>([
    {
      id: "1",
      category: "INFRASTRUCTURE",
      priority: "MEDIUM",
      title: "Severe Road Pothole",
      description: "Deep treacherous pothole right before the main corner turning.",
      location: "Bengaluru Urban",
      upvotes: 3,
      status: "Reported"
    },
    {
      id: "2",
      category: "WATER & LEAKAGE",
      priority: "HIGH",
      title: "Severe Sewage & Main Clogging on Outer Ring Road (ORR)",
      description: "Monsoon deluge has caused massive sewage water logging near Silk Board flyover entry.",
      location: "Bengaluru Urban",
      upvotes: 38,
      status: "In Progress"
    }
  ]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else if (theme === "light") {
      root.classList.remove("dark");
    } else if (theme === "system") {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.toggle("dark", isDark);
    }
  }, [theme]);

  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([
    {
      id: "user-dinesh",
      name: "Dinesh Chandrasekhar",
      email: "dinesh@civic.org",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=dinesh",
      points: 320,
      reportsSubmitted: 3,
      verificationsCompleted: 7,
      badges: ["Trash Buster", "Super Verifier"]
    },
    {
      id: "user-sneha",
      name: "Sneha Joshi",
      email: "sneha@civic.org",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=Sneha",
      points: 480,
      reportsSubmitted: 6,
      verificationsCompleted: 4,
      badges: ["Pothole Patrol", "Trash Buster", "Eco Warrior", "Civic Mentor"]
    },
    {
      id: "user-rookie",
      name: "Amogh",
      email: "amoghbiyal@gmail.com",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=Amogh",
      points: 120,
      reportsSubmitted: 1,
      verificationsCompleted: 2,
      badges: ["Civic Rookie"]
    }
  ]);

  useEffect(() => {
    setLeaderboard(prev => prev.map(u => u.id === currentUserProfile.id ? currentUserProfile : u));
  }, [currentUserProfile]);

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch("/api/reports");
        if (response.ok) {
          const data = await response.json();
          setReports(data);
          
          // Map backend reports to our strict CivicIssue interface structure
          const mappedIssues: CivicIssue[] = data.map((r: any) => ({
            id: r.id,
            category: r.category,
            priority: r.priority.toUpperCase() as "LOW" | "MEDIUM" | "HIGH",
            title: r.title,
            description: r.description,
            location: r.district,
            upvotes: r.upvotes,
            status: r.status as any,
            hasVoted: r.votes?.some((v: any) => v.userId === currentUserProfile.id) || false
          }));
          setIssues(mappedIssues);
          
          if (selectedReport) {
            const up = data.find((r: Report) => r.id === selectedReport.id);
            if (up) setSelectedReport(up);
          }
        }
      } catch (err) {
        console.error("Error loading reports from backend server:", err);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, [lastUpdateTime, currentUserProfile.id]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleReportIssueSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const finalTitle = selectedProblemType === "Others" ? customProblemType : selectedProblemType;
    if (!finalTitle || !formDescription || !formDistrict) {
      triggerToast("Please provide all required fields!");
      return;
    }

    setFormSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title: finalTitle, 
          description: formDescription, 
          district: formDistrict, 
          reporterName: currentUserProfile.name,
          lat: formLat, 
          lng: formLng 
        })
      });

      if (res.ok) {
        const newIssueFromResponse = await res.json();
        
        // Match the strict CivicIssue interface and sync issues state
        const newIssue: CivicIssue = {
          id: newIssueFromResponse.id,
          category: newIssueFromResponse.category,
          priority: newIssueFromResponse.priority.toUpperCase() as "LOW" | "MEDIUM" | "HIGH",
          title: newIssueFromResponse.title,
          description: newIssueFromResponse.description,
          location: newIssueFromResponse.district,
          upvotes: newIssueFromResponse.upvotes,
          status: newIssueFromResponse.status as any,
          hasVoted: false
        };
        setIssues(prev => [...prev, newIssue]);
        setReports(prev => [newIssueFromResponse, ...prev]);
        
        const pointsEarned = 25;
        setCurrentUserProfile(prev => ({ 
          ...prev, 
          points: prev.points + pointsEarned,
          reportsSubmitted: prev.reportsSubmitted + 1 
        }));
        
        triggerToast(`Issue submitted! Earned ${pointsEarned} points.`);
        setShowReportForm(false);
        setLastUpdateTime(new Date().toISOString());
      }
    } catch (err) { console.error(err); } finally { setFormSubmitting(false); }
  };

  const updateStatus = (upvotes: number): "Reported" | "In Progress" | "Resolved" | "Verified Fix" => {
    if (upvotes < 5) return "Reported";
    if (upvotes < 10) return "In Progress";
    if (upvotes < 25) return "Resolved";
    return "Verified Fix";
  };

  const handleVote = async (issueId: string, option: "Verified" | "Needs Verification" | "Inaccurate Location" | "Spam/Duplicate") => {
    console.log(`[VOTE] Submitting direct Firestore vote for issue: ${issueId}, Option: ${option}`);

    try {
      const db = await getFirebaseDb();
      const reportRef = doc(db, "reports", issueId);
      const voteRef = doc(db, "reports", issueId, "votes", currentUserProfile.id);

      await runTransaction(db, async (transaction) => {
        const reportDoc = await transaction.get(reportRef);
        const reportData = reports.find(r => r.id === issueId);

        let currentUpvotes = 0;
        let currentVoteCounts = {
          verified: 0,
          needsVerification: 0,
          inaccurateLocation: 0,
          spamDuplicate: 0
        };

        let initialData: any = null;

        if (!reportDoc.exists()) {
          // Initialize parent report document in Firestore with strict default schema metrics
          const defaultReportData = reportData ? {
            id: reportData.id,
            title: reportData.title || "Report",
            description: reportData.description || "No description provided",
            district: reportData.district || reportData.location || "Bengaluru Urban",
            category: reportData.category || "Infrastructure",
            priority: reportData.priority || "Medium",
            reporterName: reportData.reporterName || "Anonymous",
            createdAt: reportData.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lat: reportData.lat || 12.9716,
            lng: reportData.lng || 77.5946,
            verifiedBy: reportData.verifiedBy || [],
            falseFlags: reportData.falseFlags || 0,
            falseFlaggedBy: reportData.falseFlaggedBy || [],
            imageUrl: reportData.imageUrl || "",
            aiAnalysis: reportData.aiAnalysis || "",
            actionRequired: reportData.actionRequired || "",
            estimatedImpactPoints: reportData.estimatedImpactPoints || 25,
            impactMetrics: reportData.impactMetrics || { safetyImprovement: "Medium", co2SavingsKg: 0, affectedResidents: 150 },
            evidenceNotes: reportData.evidenceNotes || []
          } : {
            id: issueId,
            title: "Report",
            description: "No description provided",
            district: "Bengaluru Urban",
            category: "Infrastructure",
            priority: "Medium",
            reporterName: "Anonymous",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lat: 12.9716,
            lng: 77.5946
          };

          initialData = {
            ...defaultReportData,
            status: "Reported",
            upvotes: 0,
            voteCounts: {
              verified: 0,
              needsVerification: 0,
              inaccurateLocation: 0,
              spamDuplicate: 0
            }
          };
        } else {
          initialData = reportDoc.data();
        }

        currentUpvotes = initialData.upvotes ?? 0;
        currentVoteCounts = initialData.voteCounts || {
          verified: 0,
          needsVerification: 0,
          inaccurateLocation: 0,
          spamDuplicate: 0
        };

        // Check if the user has already voted on this report
        const voteDoc = await transaction.get(voteRef);
        if (voteDoc.exists()) {
          throw new Error("You have already verified or voted on this issue.");
        }

        // Map the selected option to its corresponding field inside voteCounts
        let fieldToIncrement: "verified" | "needsVerification" | "inaccurateLocation" | "spamDuplicate" = "verified";
        if (option === "Needs Verification") fieldToIncrement = "needsVerification";
        else if (option === "Inaccurate Location") fieldToIncrement = "inaccurateLocation";
        else if (option === "Spam/Duplicate") fieldToIncrement = "spamDuplicate";

        const nextVoteCounts = {
          ...currentVoteCounts,
          [fieldToIncrement]: (currentVoteCounts[fieldToIncrement] || 0) + 1
        };

        // Increment total 'upvotes' aggregate only if option is 'Verified'
        const isVerifiedVote = (option === "Verified");
        const nextUpvotes = isVerifiedVote ? (currentUpvotes + 1) : currentUpvotes;

        // Evaluate dynamic status thresholds
        const nextStatus = updateStatus(nextUpvotes);

        // Atomic update of the document metrics
        transaction.set(reportRef, {
          ...initialData,
          upvotes: nextUpvotes,
          voteCounts: nextVoteCounts,
          status: nextStatus,
          updatedAt: new Date().toISOString()
        });

        // Set the subcollection record to prevent double-voting
        transaction.set(voteRef, {
          hasVoted: true,
          option,
          votedAt: new Date().toISOString()
        });
      });

      console.log(`🔥 Atomic Firestore Transaction succeeded client-side for vote on report ${issueId}!`);

      // Points and local state synchronization
      const pointsEarned = 15;
      setCurrentUserProfile(prev => ({
        ...prev,
        points: prev.points + pointsEarned,
        verificationsCompleted: (prev.verificationsCompleted || 0) + 1
      }));

      triggerToast(`Voted: "${option}"! Earned +${pointsEarned} points.`);
      setLastUpdateTime(new Date().toISOString());

    } catch (err: any) {
      console.error("❌ Exception thrown during voting submission:", err.message || err);
      triggerToast(err.message || "Voting failed. Please check connection.");
    }
  };

  const handleFlagUnresolved = async (issueId: string) => {
    try {
      const res = await fetch(`/api/reports/${issueId}/flag-unresolved`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserProfile.id })
      });

      if (res.ok) {
        const updatedReport = await res.json();
        setReports(prev => prev.map(r => r.id === issueId ? updatedReport : r));
        setIssues(prev => prev.map(issue => 
          issue.id === issueId ? { 
            ...issue, 
            status: updatedReport.status,
            isFlagged: true 
          } : issue
        ));

        const pointsEarned = 10;
        setCurrentUserProfile(prev => ({
          ...prev,
          points: prev.points + pointsEarned
        }));

        triggerToast(`Flagged resolution as disputed! Status updated. Earned +${pointsEarned} points.`);
        setLastUpdateTime(new Date().toISOString());
      } else {
        const errData = await res.json();
        triggerToast(errData.error || "Failed to flag resolution.");
      }
    } catch (err) { 
      console.error("Flagging failed:", err);
      triggerToast("Flagging unresolved failed.");
    }
  };

  const handleVerify = async (issueId: string) => {
    await handleVote(issueId, "Verified");
  };

  const handleFlagReport = async (issueId: string) => {
    await handleFlagUnresolved(issueId);
  };

  useEffect(() => {
    if (citizenPoints >= 150 && !unlockedBadges.includes("Pothole Patrol")) {
      setUnlockedBadges(prev => [...prev, "Pothole Patrol"]);
    }
    if (citizenPoints >= 200 && !unlockedBadges.includes("Civic Warrior")) {
      setUnlockedBadges(prev => [...prev, "Civic Warrior"]);
    }
  }, [citizenPoints, unlockedBadges]);

  const handleToggleProfile = (profileType: "dinesh" | "sneha" | "rookie") => {
    let targetId = "user-rookie";
    if (profileType === "dinesh") targetId = "user-dinesh";
    if (profileType === "sneha") targetId = "user-sneha";
    
    const profile = leaderboard.find(u => u.id === targetId);
    if (profile) {
      setCurrentUserProfile(profile);
      triggerToast(`Switched to profile: ${profile.name}`);
    }
  };

  const filteredReports = reports.filter(r => {
    const dMatch = !selectedDistrict || r.district === selectedDistrict;
    const cMatch = categoryFilter === "All" || r.category === categoryFilter;
    const pMatch = priorityFilter === "All" || r.priority === priorityFilter;
    const sMatch = statusFilter === "All" || r.status === statusFilter;
    return dMatch && cMatch && pMatch && sMatch;
  });

  const content = (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#030712] text-[#0f172a] dark:text-[#cbd5e1] flex flex-col font-sans selection:bg-[#e0f2fe] antialiased overflow-x-hidden tracking-tight">
      <header className="sticky top-0 z-30 bg-[#ffffff]/95 dark:bg-[#030712]/95 backdrop-blur-md border-b border-[#e2e8f0]/70 dark:border-[#1e293b] select-none px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0284c7] rounded-2xl flex items-center justify-center text-white shadow-md shadow-[#0284c7]/10">
              <ShieldCheck className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-[#0f172a] dark:text-[#cbd5e1] leading-none">Community Hero</h1>
              <p className="text-[10px] text-[#64748b] dark:text-[#94a3b8] font-semibold tracking-wider uppercase mt-1">Hyperlocal Problem Solver</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-[#f0f9ff]/90 dark:bg-[#030712]/95 p-1 rounded-2xl border border-[#e2e8f0]/70 dark:border-[#1e293b] overflow-x-auto max-w-[550px] no-scrollbar shrink-0 select-none">
            <button
              onClick={() => setActiveTab("feed")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "feed" ? "bg-[#e0f2fe] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] shadow-sm" : "text-[#475569] dark:text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#38bdf8]"
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <TranslatedText text="Feed & Map" language={userLanguage} />
            </button>
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "dashboard" ? "bg-[#e0f2fe] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] shadow-sm" : "text-[#475569] dark:text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#38bdf8]"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <TranslatedText text="Dashboard" language={userLanguage} />
            </button>
            <button
              onClick={() => setActiveTab("predictive")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "predictive" ? "bg-[#e0f2fe] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] shadow-sm" : "text-[#475569] dark:text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#38bdf8]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0284c7]" />
              <TranslatedText text="AI Predictions" language={userLanguage} />
            </button>
            <button
              onClick={() => setActiveTab("gamification")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "gamification" ? "bg-[#e0f2fe] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] shadow-sm" : "text-[#475569] dark:text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#38bdf8]"
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <TranslatedText text="Badges" language={userLanguage} />
            </button>
            <button
              onClick={() => setActiveTab("chatbot")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "chatbot" ? "bg-[#e0f2fe] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] shadow-sm" : "text-[#475569] dark:text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#38bdf8]"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-[#0284c7]" />
              <TranslatedText text="Chatbot" language={userLanguage} />
            </button>
            <button
              onClick={() => setActiveTab("api")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "api" ? "bg-[#e0f2fe] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] shadow-sm" : "text-[#475569] dark:text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#38bdf8]"
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-[#0284c7]" />
              <TranslatedText text="API Sandbox" language={userLanguage} />
            </button>
          </nav>

          <div className="flex items-center gap-3.5">
            <LanguageSelector currentLanguage={userLanguage} onLanguageChange={(lang) => setUserLanguage(lang)} />
            
            <div className="flex items-center gap-2 p-1 bg-[#f1f5f9] dark:bg-[#0f172a] border border-[#e2e8f0] dark:border-[#1e293b] rounded-xl">
              <button
                onClick={() => setTheme("light")}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all duration-200 font-sans text-[11px] font-bold tracking-tight uppercase ${
                  theme === "light" ? "bg-[#ffffff] text-[#0284c7] shadow-sm font-bold" : "text-[#94a3b8] hover:text-[#0284c7]"
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light</span>
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all duration-200 font-sans text-[11px] font-bold tracking-tight uppercase ${
                  theme === "dark" ? "bg-[#0c1424] text-[#38bdf8] shadow-sm font-bold" : "text-[#94a3b8] hover:text-[#0284c7] dark:hover:text-[#38bdf8]"
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark</span>
              </button>
              <button
                onClick={() => setTheme("system")}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all duration-200 font-sans text-[11px] font-bold tracking-tight uppercase ${
                  theme === "system" ? "bg-[#ffffff] text-[#334155] shadow-sm font-bold dark:bg-[#0c1424] dark:text-[#94a3b8]" : "text-[#94a3b8] hover:text-[#0284c7] dark:hover:text-[#38bdf8]"
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>System</span>
              </button>
            </div>

            <div className="flex items-center bg-[#f0f9ff] dark:bg-[#0c1424] border border-[#e2e8f0] dark:border-[#1e293b] rounded-xl overflow-hidden p-1 gap-1">
              <button onClick={() => handleToggleProfile("dinesh")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg ${
                currentUserProfile.id === "user-dinesh" ? "bg-[#0284c7] text-white" : "text-[#64748b] dark:text-[#94a3b8]"
              }`}>Dinesh (Super)</button>
              <button onClick={() => handleToggleProfile("sneha")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg ${
                currentUserProfile.id === "user-sneha" ? "bg-[#0284c7] text-white" : "text-[#64748b] dark:text-[#94a3b8]"
              }`}>Sneha (Pro)</button>
              <button onClick={() => handleToggleProfile("rookie")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg ${
                currentUserProfile.id === "user-rookie" ? "bg-[#0284c7] text-white" : "text-[#64748b] dark:text-[#94a3b8]"
              }`}>Amogh (Rookie)</button>
            </div>
          </div>
        </div>
      </header>

      {activeTab === "feed" && (
        <section className="bg-gradient-to-b from-[#f0f9ff] via-[#ffffff] to-transparent dark:from-[#030712]/10 dark:via-[#030712]/40 py-8 px-4">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-3xl md:text-4xl font-black text-[#0f172a] dark:text-[#cbd5e1] tracking-tight leading-tight">
                <TranslatedText text="Make Your Neighborhood Better, Together" language={userLanguage} />
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-[#94a3b8] max-w-2xl">
                <TranslatedText text="Drive smarter civic response with unified reporting, maps, and community insights." language={userLanguage} />
              </p>
            </div>
            <button onClick={() => setShowReportForm(true)} className="bg-[#38bdf8] hover:bg-[#0284c7] text-white px-5 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-sm transition-colors">
              <Plus className="w-5 h-5" />
              <TranslatedText text="Post Local Issue" language={userLanguage} />
            </button>
          </div>
        </section>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {activeTab === "feed" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-6 flex flex-col h-full">
              <div className="bg-[#ffffff] dark:bg-[#0c1424] border border-[#e2e8f0] dark:border-[#1e293b] p-4 rounded-[24px] shadow-sm space-y-4">
                <p className="text-[10px] font-semibold text-[#475569] dark:text-[#94a3b8] uppercase tracking-[0.18em] leading-relaxed">
                  <TranslatedText text="Filter Reports Feed" language={userLanguage} />
                </p>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div>
                    <label className="block text-[9px] font-semibold text-[#475569] dark:text-[#94a3b8] uppercase tracking-wide mb-1"><TranslatedText text="Category" language={userLanguage} /></label>
                    <select 
                      value={categoryFilter} 
                      onChange={(e) => setCategoryFilter(e.target.value)} 
                      className="w-full bg-[#f0f9ff] border border-[#e2e8f0] dark:bg-[#0c1424] dark:border-[#1e293b] p-2 rounded-2xl text-[11px] font-semibold text-[#0f172a] dark:text-[#cbd5e1]"
                    >
                      <TranslatedOption value="All" text="All Topics" language={userLanguage} />
                      <TranslatedOption value="Water & Leakage" text="Water & Leakage" language={userLanguage} />
                      <TranslatedOption value="Infrastructure" text="Infrastructure" language={userLanguage} />
                      <TranslatedOption value="Waste Management" text="Waste Mgmt" language={userLanguage} />
                      <TranslatedOption value="Safety & Lighting" text="Safety & Light" language={userLanguage} />
                      <TranslatedOption value="Public Transit" text="Transit" language={userLanguage} />
                      <TranslatedOption value="Environmental Care" text="Eco Care" language={userLanguage} />
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-semibold text-[#475569] dark:text-[#94a3b8] uppercase tracking-wide mb-1"><TranslatedText text="Priority" language={userLanguage} /></label>
                    <select 
                      value={priorityFilter} 
                      onChange={(e) => setPriorityFilter(e.target.value)} 
                      className="w-full bg-[#f0f9ff] border border-[#e2e8f0] dark:bg-[#0c1424] dark:border-[#1e293b] p-2 rounded-2xl text-[11px] font-semibold text-[#0f172a] dark:text-[#cbd5e1]"
                    >
                      <TranslatedOption value="All" text="All Priority" language={userLanguage} />
                      <TranslatedOption value="High" text="High" language={userLanguage} />
                      <TranslatedOption value="Medium" text="Medium" language={userLanguage} />
                      <TranslatedOption value="Low" text="Low" language={userLanguage} />
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-semibold text-[#475569] dark:text-[#94a3b8] uppercase tracking-wide mb-1"><TranslatedText text="Status" language={userLanguage} /></label>
                    <select 
                      value={statusFilter} 
                      onChange={(e) => setStatusFilter(e.target.value)} 
                      className="w-full bg-[#f0f9ff] border border-[#e2e8f0] dark:bg-[#0c1424] dark:border-[#1e293b] p-2 rounded-2xl text-[11px] font-semibold text-[#0f172a] dark:text-[#cbd5e1]"
                    >
                      <TranslatedOption value="All" text="All Status" language={userLanguage} />
                      <TranslatedOption value="Reported" text="Reported" language={userLanguage} />
                      <TranslatedOption value="Verified" text="Verified" language={userLanguage} />
                      <TranslatedOption value="In Progress" text="In Progress" language={userLanguage} />
                      <TranslatedOption value="Resolved" text="Resolved" language={userLanguage} />
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-[#ffffff] dark:bg-[#0c1424] border border-[#e2e8f0] dark:border-[#1e293b] rounded-[24px] flex-1 flex flex-col min-h-[460px] overflow-hidden shadow-sm">
                <div className="p-4 border-b border-[#e2e8f0] dark:border-[#1e293b] flex items-center justify-between bg-[#ffffff]/80 dark:bg-[#0c1424]/70">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#0284c7] animate-pulse" />
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#0f172a] dark:text-[#cbd5e1]">
                      <TranslatedText text="Live Hyperlocal Feed" language={userLanguage} />
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold bg-[#f0f9ff] border border-[#e2e8f0] dark:bg-[#0c1424] dark:border-[#1e293b] px-2.5 py-0.5 rounded-full text-[#475569] dark:text-[#94a3b8]">
                    {filteredReports.length} <TranslatedText text={filteredReports.length === 1 ? 'Alert' : 'Alerts'} language={userLanguage} />
                  </span>
                </div>

                <div className="overflow-y-auto flex-1 max-h-[520px] divide-y divide-[#e2e8f0] dark:divide-[#1e293b]">
                  {filteredReports.length === 0 ? (
                    <div className="p-8 text-center text-[#94a3b8] text-xs flex flex-col items-center justify-center gap-2 h-full py-16">
                      <Info className="w-8 h-8 text-[#cbd5e1]" />
                      <p className="font-bold"><TranslatedText text="No reports fit criteria" language={userLanguage} /></p>
                      <p className="text-[10px] opacity-70"><TranslatedText text="Try expanding filters to locate active regional issues." language={userLanguage} /></p>
                    </div>
                  ) : (
                    filteredReports.map((report) => {
                      const getCategoryStyles = (cat: string) => {
                        switch (cat) {
                          case "Water & Leakage": return "bg-[#f0f9ff] text-[#0284c7] border-[#bae6fd] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
                          case "Infrastructure": return "bg-[#f0f9ff] text-[#0f172a] border-[#e2e8f0] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
                          case "Waste Management": return "bg-[#f8fafc] text-[#0f172a] border-[#e2e8f0] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
                          case "Safety & Lighting": return "bg-[#f8fafc] text-[#0f172a] border-[#e2e8f0] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
                          case "Public Transit": return "bg-[#f8fafc] text-[#0f172a] border-[#e2e8f0] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
                          case "Environmental Care": return "bg-[#f8fafc] text-[#0f172a] border-[#e2e8f0] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
                          default: return "bg-[#f0f9ff] text-[#0f172a] border-[#e2e8f0] dark:bg-[#0c1424] dark:text-[#38bdf8]";
                        }
                      };

                      const getPriorityClass = (prio: string) => {
                        switch (prio) {
                          case "High": return "text-[#dc2626] dark:text-[#fb7185] font-extrabold";
                          case "Medium": return "text-[#0f172a] dark:text-[#38bdf8] font-bold";
                          default: return "text-[#475569] dark:text-[#94a3b8] font-semibold";
                        }
                      };

                      const formatDateStr = (iso: string) => {
                        try {
                          return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                        } catch {
                          return "";
                        }
                      };

                      const isSelected = selectedReport?.id === report.id;

                      return (
                        <div 
                          key={report.id} 
                          onClick={() => setSelectedReport(report)} 
                          className={`p-4 cursor-pointer hover:bg-[#f0f9ff]/90 dark:hover:bg-[#0f172a]/40 transition-all flex gap-3.5 border-l-4 ${
                            isSelected 
                              ? "bg-[#f0f9ff]/30 dark:bg-[#0f172a]/30 border-l-[#0284c7] dark:border-[#38bdf8]" 
                              : "border-l-transparent"
                          }`}
                        >
                          <div className="flex-1 space-y-1.5 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${getCategoryStyles(report.category)}`}>
                                  {report.category}
                                </span>
                                <span className={`text-[8.5px] uppercase tracking-wider ${getPriorityClass(report.priority)}`}>
                                  {report.priority}
                                </span>
                              </div>
                              <span className="text-[10px] text-[#475569] dark:text-[#94a3b8] font-mono shrink-0 font-semibold">
                                {formatDateStr(report.createdAt)}
                              </span>
                            </div>

                            <div>
                              <h4 className="text-sm font-black text-[#0f172a] dark:text-[#cbd5e1] leading-tight line-clamp-2">
                                <TranslatedText text={report.title} language={userLanguage} />
                              </h4>
                              <p className="text-[11px] text-[#475569] dark:text-[#94a3b8] leading-relaxed line-clamp-2 mt-0.5">
                                <TranslatedText text={report.description} language={userLanguage} />
                              </p>
                            </div>

                            <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                              <ProblemVotingInterface 
                                issue={issues.find(i => i.id === report.id) || {
                                  id: report.id,
                                  category: report.category,
                                  priority: report.priority.toUpperCase() as any,
                                  title: report.title,
                                  description: report.description,
                                  location: report.district,
                                  upvotes: report.upvotes,
                                  status: report.status as any,
                                  hasVoted: false
                                }}
                                onVote={handleVote}
                                onFlag={() => handleFlagReport(report.id)}
                              />
                            </div>
                          </div>

                          {report.imageUrl && (
                            <div className="w-14 h-14 rounded-3xl overflow-hidden bg-[#f0f9ff] shrink-0 border border-[#e2e8f0] dark:border-[#1e293b] self-center">
                              <img
                                src={report.imageUrl}
                                alt={report.title}
                                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-8 flex flex-col h-full">
              <div className="h-[430px] shrink-0 rounded-[24px] overflow-hidden shadow-sm shadow-[#0c1424]/10">
                <ReportMap reports={reports} selectedDistrict={selectedDistrict} onSelectDistrict={setSelectedDistrict} onVerifyReport={handleVerify} onSelectReport={setSelectedReport} selectedReport={selectedReport} />
              </div>

              {/* Dedicated Community Verification Board */}
              <div className="bg-[#ffffff] dark:bg-[#0c1424] border border-[#e2e8f0]/70 dark:border-[#1e293b] rounded-[24px] p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#0284c7]" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0f172a] dark:text-[#cbd5e1]">
                      <TranslatedText text="Community Verification Board" language={userLanguage} />
                    </h3>
                  </div>
                  <span className="text-[9px] font-bold bg-[#f0f9ff] text-[#0284c7] px-2.5 py-0.5 rounded-full border border-sky-100 dark:bg-sky-950/20 dark:text-[#38bdf8] dark:border-sky-900/50">
                    {reports.filter(r => r.status !== "Verified Fix").length} <TranslatedText text="Active" language={userLanguage} />
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[420px] overflow-y-auto pr-1">
                  {reports.map((report) => {
                    const hasVotedAny = report.votes?.some((v: any) => v.userId === currentUserProfile.id);
                    const isUserFlagged = report.flags?.some((f: any) => f.userId === currentUserProfile.id);

                    return (
                      <div key={report.id} className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 hover:border-slate-200 dark:hover:border-slate-700/80 transition-all flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 shadow-sm border border-slate-200/50 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                              {report.category}
                            </span>
                            <span className={`text-[9px] font-extrabold uppercase ${report.priority === "High" ? "text-red-500" : report.priority === "Medium" ? "text-amber-500" : "text-slate-500"}`}>
                              {report.priority}
                            </span>
                          </div>

                          <h4 className="text-xs font-black text-slate-850 dark:text-slate-200 line-clamp-1">
                            {report.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {report.description}
                          </p>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono flex items-center gap-1">
                            <MapPin size={11} />
                            <span className="truncate">{report.district}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
                          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">
                            <span>Status: <span className="font-extrabold text-[#0284c7]">{report.status}</span></span>
                            <span>{report.upvotes} {report.upvotes === 1 ? "Check" : "Checks"}</span>
                          </div>

                          {report.status !== "Resolved" && report.status !== "Verified Fix" ? (
                            <div className="grid grid-cols-2 gap-1.5">
                              {(["Verified", "Needs Verification", "Inaccurate Location", "Spam/Duplicate"] as const).map((opt) => {
                                const hasVotedThis = report.votes?.some((v: any) => v.userId === currentUserProfile.id && v.option === opt);

                                return (
                                  <button
                                    key={opt}
                                    disabled={hasVotedAny}
                                    onClick={() => handleVote(report.id, opt)}
                                    className={`px-2 py-1 text-[9px] font-black rounded-lg transition-all flex items-center justify-center border ${
                                      hasVotedThis
                                        ? "bg-sky-500 text-white border-sky-500 shadow-sm"
                                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750"
                                    } disabled:opacity-75`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              {report.status === "Resolved" && (
                                <button
                                  disabled={isUserFlagged}
                                  onClick={() => handleFlagUnresolved(report.id)}
                                  className={`w-full py-1.5 px-2.5 rounded-lg text-[9.5px] font-bold flex items-center justify-center gap-1.5 transition-all border ${
                                    isUserFlagged
                                      ? "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                      : "bg-rose-500 hover:bg-rose-600 text-white border-rose-500 shadow-sm"
                                  }`}
                                >
                                  <ShieldAlert size={12} />
                                  <span>{isUserFlagged ? "Flagged as Disputed" : "Flag as Unresolved/Disputed"}</span>
                                </button>
                              )}
                              {report.status === "Verified Fix" && (
                                <div className="text-[10px] text-center font-bold text-emerald-500 bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20 flex items-center justify-center gap-1">
                                  <CheckCircle2 size={12} />
                                  <span>✓ Verified Fix (Closed)</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === "dashboard" && <ImpactDashboard reports={reports} language={userLanguage} />}
        {activeTab === "predictive" && <PredictiveAIPanel lastReportUpdateTime={lastUpdateTime} language={userLanguage} />}
        {activeTab === "gamification" && <CivicBadges userProfile={currentUserProfile} leaderboard={leaderboard} language={userLanguage} /> }
        {activeTab === "chatbot" && (<div className="h-[480px] max-w-2xl mx-auto"><CivicChatBot language={userLanguage} /></div>)}
        {activeTab === "api" && <APIExplorer />}
      </main>

      <AnimatePresence>
        {showReportForm && (
          <motion.div 
            initial={{ x: "100%" }} 
            animate={{ x: 0 }} 
            exit={{ x: "100%" }} 
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:max-w-md bg-[#ffffff] dark:bg-[#0c1424] shadow-2xl z-50 p-6 overflow-y-auto border-l border-[#e2e8f0] dark:border-[#1e293b] flex flex-col"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#e2e8f0]/70 dark:border-[#1e293b] mb-6">
              <div>
                <h3 className="text-base font-black tracking-tight text-[#0f172a] dark:text-[#cbd5e1] flex items-center gap-2">
                  <span>Report Hyperlocal Issue</span>
                </h3> 
                <p className="text-[10px] text-[#64748b] dark:text-[#94a3b8] font-semibold tracking-wider uppercase mt-1">Direct Municipal Integration</p>
              </div>
              <button 
                onClick={() => setShowReportForm(false)} 
                className="w-8 h-8 rounded-full hover:bg-[#f0f9ff] dark:hover:bg-[#1e293b] flex items-center justify-center text-[#cbd5e1] hover:text-[#475569] dark:hover:text-[#cbd5e1] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReportIssueSubmit} className="space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#64748b] dark:text-[#94a3b8] uppercase tracking-wider block">
                    <TranslatedText text="1. Problem Type / Category" language={userLanguage} />
                  </label>
                  <select 
                    value={selectedProblemType}
                    onChange={(e) => setSelectedProblemType(e.target.value)}
                    className="w-full bg-[#f0f9ff] dark:bg-[#0c1424] border border-[#e2e8f0] dark:border-[#1e293b] p-3 rounded-2xl text-sm font-semibold text-[#0f172a] dark:text-[#cbd5e1] focus:border-[#0284c7] outline-none focus:ring-2 focus:ring-[#0284c7]/30 cursor-pointer"
                  >
                    <option value="Severe Road Pothole">Severe Road Pothole</option>
                    <option value="Broken Pavement / Footpath">Broken Pavement / Footpath</option>
                    <option value="Water Leakage / Pipe Burst">Water Leakage / Pipe Burst</option>
                    <option value="Open Drain / Exposed Sewer">Open Drain / Exposed Sewer</option>
                    <option value="Garbage Overlap / Littering Site">Garbage Dump & Improper Disposal</option>
                    <option value="Streetlight Outage">Streetlight Outage</option>
                    <option value="Traffic Congestion & Safety">Traffic Congestion & Safety</option>
                    <option value="Air Pollution & Dust">Air Pollution & Dust</option>
                    <option value="Others">Others (Type Custom Problem)</option>
                  </select>
                </div>

                {selectedProblemType === "Others" && (
                  <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                    <label className="text-[10px] font-bold text-[#64748b] dark:text-[#94a3b8] uppercase tracking-wider block">
                      <TranslatedText text="Describe Custom Problem Type" language={userLanguage} />
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={customProblemType} 
                      onChange={(e) => setCustomProblemType(e.target.value)} 
                      placeholder="e.g. Broken park bench, low-hanging wire..." 
                      className="w-full bg-[#f0f9ff] border border-[#e2e8f0] dark:border-[#1e293b] p-2.5 rounded-2xl text-sm text-[#0f172a] dark:text-[#cbd5e1] dark:bg-[#0c1424] focus:border-[#0284c7] outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#64748b] dark:text-[#94a3b8] uppercase tracking-wider block">
                    <TranslatedText text="2. Description of Problem" language={userLanguage} />
                  </label>
                  <textarea
                    required
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Provide specific, helpful context..."
                    rows={3}
                    className="w-full bg-[#f0f9ff] dark:bg-[#0c1424] border border-[#e2e8f0] dark:border-[#1e293b] p-2.5 rounded-2xl text-sm text-[#0f172a] dark:text-[#cbd5e1] focus:border-[#0284c7] outline-none resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#64748b] dark:text-[#94a3b8] uppercase tracking-wider flex items-center justify-between">
                    <span><TranslatedText text="3. Pinpoint Location on Google Maps" language={userLanguage} /></span>
                    <span className="text-[9px] font-normal text-[#94a3b8] uppercase font-mono"><TranslatedText text="Interactive" language={userLanguage} /></span>
                  </label>
                  
                  <LocationPicker
                    onLocationChange={(details) => {
                      setFormDistrict(details.district);
                      setFormLat(details.lat);
                      setFormLng(details.lng);
                      setFormLocationName(details.localName);
                      setFormCity(details.city);
                      setFormPincode(details.pincode);
                    }}
                    initialValue={{
                      district: formDistrict,
                      lat: formLat,
                      lng: formLng,
                      localName: formLocationName,
                      city: formCity,
                      pincode: formPincode
                    }}
                  />

                  <div className="bg-[#f0f9ff] dark:bg-[#0c1424] p-4 rounded-3xl border border-[#e2e8f0]/70 dark:border-[#1e293b] space-y-2">
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#64748b] dark:text-[#94a3b8] uppercase tracking-wide">
                      <MapPin className="w-3.5 h-3.5 text-[#0284c7]" />
                      <span><TranslatedText text="Pinpoint Location Feedback" language={userLanguage} /></span>
                    </div>
                    <p className="text-sm font-extrabold text-[#0f172a] dark:text-[#cbd5e1]">
                      {formLocationName || "M.G. Road Metro"}, {formCity || "Bengaluru"} ({formPincode || "560001"})
                    </p>
                    <div className="flex items-center justify-between text-[9px] text-[#64748b] dark:text-[#94a3b8] font-mono">
                      <span>District: {formDistrict}</span>
                      <span>Lat: {formLat.toFixed(4)}, Lng: {formLng.toFixed(4)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#64748b] dark:text-[#94a3b8] uppercase tracking-wider block">
                    <TranslatedText text="4. Secure AI Media Validation Channel" language={userLanguage} />
                  </label>
                  <MunicipalReportUpload 
                    lat={formLat}
                    lng={formLng}
                    address={formLocationName}
                    city={formCity}
                    pincode={formPincode}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#e2e8f0] dark:border-[#1e293b] mt-6 space-y-2.5">
                <button 
                  type="submit" 
                  disabled={formSubmitting}
                  className="w-full bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-50 text-white p-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#0284c7]/20 cursor-pointer select-none transition-colors"
                >
                  {formSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Classifying with Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 font-bold" />
                      <span><TranslatedText text="File Hyperlocal Ticket" language={userLanguage} /></span>
                    </>
                  )}
                </button>
                <button 
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="w-full bg-[#f0f9ff] hover:bg-[#e0f2fe] dark:bg-[#0c1424] dark:hover:bg-[#1e293b] border border-[#e2e8f0] dark:border-[#1e293b] p-3 rounded-2xl font-bold text-sm text-[#0284c7] dark:text-[#38bdf8] hover:text-[#0369a1] dark:hover:text-[#38bdf8] cursor-pointer select-none transition-colors"
                >
                  <TranslatedText text="Cancel" language={userLanguage} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="bg-[#f8fafc] dark:bg-[#0c1424] border-t border-[#e2e8f0] dark:border-[#1e293b] py-6 text-center text-xs text-[#64748b] dark:text-[#94a3b8] mt-auto">
        <p>© 2026 Community Hero Inc. All rights reserved.</p>
      </footer>
    </div>
  );

  if (hasValidKey) {
    return (
      <APIProvider apiKey={API_KEY} version="weekly">
        {content}
      </APIProvider>
    );
  }

  return <>{content}</>;
}