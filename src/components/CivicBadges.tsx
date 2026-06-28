import { UserProfile } from "@/src/types";
import { Trophy, Medal, Award, Star, Flame, Sparkles, CheckCircle2, UserCheck } from "lucide-react";
import { motion } from "motion/react";

interface CivicBadgesProps {
  userProfile: UserProfile;
  leaderboard: UserProfile[];
  language?: string;
}

interface BadgeDef {
  name: string;
  desc: string;
  icon: any;
  iconColor: string;
  bgColor: string;
}

const BADGES_DEFINITIONS: Record<string, BadgeDef> = {
  "Pothole Patrol": {
    name: "Pothole Patrol",
    desc: "Reported or verified heavy pavement or structural roadway hazards",
    icon: Award,
    iconColor: "text-slate-600 dark:text-slate-400",
    bgColor: "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
  },
  "Trash Buster": {
    name: "Trash Buster",
    desc: "Facilitated local public cleanliness by reporting illegal dumping or commercial waste blockages",
    icon: Trash2Icon,
    iconColor: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900"
  },
  "Eco Warrior": {
    name: "Eco Warrior",
    desc: "Helped botanical care and environmental issues like dangerous fallen branches",
    icon: LeafIcon,
    iconColor: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900"
  },
  "Super Verifier": {
    name: "Super Verifier",
    desc: "Completed community audits on 3+ reports to speed up official city interventions",
    icon: BadgeCheckIcon,
    iconColor: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900"
  },
  "Beacon of Safety": {
    name: "Beacon of Safety",
    desc: "Reported critical streetlighting outages protecting children and park goers",
    icon: LightbulbIcon,
    iconColor: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-50/70 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900"
  },
  "Civic Mentor": {
    name: "Civic Mentor",
    desc: "Reached high community ranks. Earned total impact score of 300+ points",
    icon: ShieldCheckIcon,
    iconColor: "text-indigo-600 dark:text-indigo-400",
    bgColor: "bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900"
  }
};

// Simple visual fallback support utilities because standard icons might not have trash/leaf
function Trash2Icon(props: any) {
  return <Medal {...props} />;
}
function LeafIcon(props: any) {
  return <Award {...props} />;
}
function BadgeCheckIcon(props: any) {
  return <Star {...props} />;
}
function LightbulbIcon(props: any) {
  return <Flame {...props} />;
}
function ShieldCheckIcon(props: any) {
  return <Trophy {...props} />;
}

export default function CivicBadges({ userProfile, leaderboard, language }: CivicBadgesProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* User profile & Accolades summary card */}
      <div className="lg:col-span-2 select-none space-y-6">
        
        {/* Profile Card */}
        <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-950 dark:to-slate-950 p-6 rounded-2xl border border-slate-800 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
          <div className="absolute top-0 right-0 p-10 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl border-2 border-indigo-400/50 overflow-hidden shadow-inner bg-slate-800/40">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-1.5 -right-1.5 bg-yellow-400 text-slate-950 p-1.5 rounded-lg shadow font-black text-xs flex items-center justify-center gap-0.5">
              <Star className="w-3.5 h-3.5 fill-slate-950 stroke-none" />
              lvl 3
            </div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-2">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">ACTIVE NEIGHBORHOOD HERO</p>
              <h3 className="text-xl font-bold tracking-tight">{userProfile.name}</h3>
              <p className="text-xs text-slate-400">{userProfile.email}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-t-white/10 max-w-sm mt-3 text-center">
              <div className="bg-white/5 border border-white/10 p-2 rounded-xl">
                <p className="text-[9px] text-slate-400 uppercase font-semibold">Total Score</p>
                <p className="text-sm font-bold text-yellow-300">{userProfile.points} pts</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-2 rounded-xl">
                <p className="text-[9px] text-slate-400 uppercase font-semibold">Reported</p>
                <p className="text-sm font-bold text-white">{userProfile.reportsSubmitted} issues</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-2 rounded-xl">
                <p className="text-[9px] text-slate-400 uppercase font-semibold">Verified</p>
                <p className="text-sm font-bold text-white">{userProfile.verificationsCompleted} checks</p>
              </div>
            </div>
          </div>
        </div>

        {/* Badges Collection Grid */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="mb-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Earned Badges & Social Badging
            </h4>
            <p className="text-xs text-slate-400">Unlock citizen accolades directly by submitting real issues or validating active posts</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.keys(BADGES_DEFINITIONS).map((badgeKey) => {
              const badge = BADGES_DEFINITIONS[badgeKey];
              const isUnlocked = userProfile.badges.includes(badgeKey);
              const IconComp = badge.icon;
              
              return (
                <div
                  key={badgeKey}
                  className={`border p-3.5 rounded-xl transition-all flex gap-3 ${
                    isUnlocked
                      ? `${badge.bgColor} shadow-2xs`
                      : "bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800 opacity-50 grayscale select-none"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg shrink-0 flex items-center justify-center border border-current/15 ${isUnlocked ? badge.iconColor : 'text-slate-400'}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-none">{badge.name}</p>
                      {isUnlocked && (
                        <span className="bg-indigo-600 text-white rounded-full text-[8px] font-bold px-1.5 py-0.5 min-w-[20px] text-center uppercase tracking-wide">
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                      {badge.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Community Hero Leaderboard */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col h-full select-none">
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mb-1">
            <Trophy className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            Top Citizen Leaders
          </h4>
          <p className="text-xs text-slate-400 mb-4 font-normal">Aurora Heights leaderboard based on verified civic impact actions</p>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto max-h-[420px] pr-1">
          {leaderboard
            .sort((a,b) => b.points - a.points)
            .map((user, idx) => {
              const isCurrentUser = user.email === userProfile.email;
              const placeColor = idx === 0 
                ? "bg-yellow-100 text-yellow-700 font-bold dark:bg-yellow-950/40 dark:text-yellow-400" 
                : idx === 1 
                  ? "bg-slate-100 text-slate-700 font-bold dark:bg-slate-800 dark:text-slate-300" 
                  : idx === 2 
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400" 
                    : "bg-slate-50 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400";
              
              return (
                <div
                  key={user.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                    isCurrentUser 
                      ? "bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900 ring-1 ring-indigo-500/20" 
                      : "bg-slate-50/20 hover:bg-slate-50/70 border-slate-100 dark:border-slate-800/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded-md text-[10px] flex items-center justify-center font-bold ${placeColor}`}>
                      {idx + 1}
                    </span>
                    
                    <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        {user.name}
                        {isCurrentUser && (
                          <span className="text-[8px] bg-indigo-600 text-white rounded px-1.5 py-0.2 tracking-wide font-medium uppercase font-sans">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-400">
                        {user.reportsSubmitted} reports • {user.badges.length} badges
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-black text-slate-950 dark:text-slate-100 font-mono">
                      {user.points}
                    </p>
                    <p className="text-[8px] text-slate-400 font-semibold tracking-wider">
                      POINTS
                    </p>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Dynamic Tip at bottom of Leaderboard */}
        <div className="mt-4 pt-3 border-t border-t-slate-100 dark:border-t-slate-800 text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 leading-tight">
          <UserCheck className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span>Each verified report gives 25 points. Resolving verification duplicates contributes to overall civic integrity!</span>
        </div>
      </div>

    </div>
  );
}
