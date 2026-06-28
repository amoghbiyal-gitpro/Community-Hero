import { Report, CommunityStats } from "@/src/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from "recharts";
import { Leaf, Users, CheckCircle, ShieldCheck, Zap } from "lucide-react";

interface ImpactDashboardProps {
  reports: Report[];
  language?: string;
}

export default function ImpactDashboard({ reports, language }: ImpactDashboardProps) {
  
  // Calculate aggregate metrics
  const totalReportsNum = reports.length;
  const resolvedReports = reports.filter(r => r.status === "Resolved");
  const inProgressReports = reports.filter(r => r.status === "In Progress");
  const verifiedReports = reports.filter( r => r.status === "Verified");
  const activeReportsNum = totalReportsNum - resolvedReports.length;

  const totalUpvotes = reports.reduce((acc, r) => acc + (r.upvotes || 0), 0);
  
  // Carbon savings computed from resolved reports only
  const totalCarbonSavings = resolvedReports.reduce((acc, r) => acc + (r.impactMetrics?.co2SavingsKg || 0), 0) + 120; // base offset
  
  // Total residents helped from verified & in progress & resolved
  const totalResidentsHelped = reports.reduce((acc, r) => {
    if (r.status !== "Reported") {
      return acc + (r.impactMetrics?.affectedResidents || 0);
    }
    return acc;
  }, 0);

  // Category chart distribution data
  const categoryCounts: Record<string, number> = {};
  reports.forEach(r => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    "Active Issues": reports.filter(r => r.category === cat && r.status !== "Resolved").length,
    "Resolved Issues": reports.filter(r => r.category === cat && r.status === "Resolved").length,
  }));

  // District statistics data
  const districts = ["New Delhi", "Mumbai Suburban", "Kolkata", "Bengaluru Urban", "Pune"];
  const districtPerformanceData = districts.map((district, idx) => {
    const dReports = reports.filter(r => r.district === district);
    const solved = dReports.filter(r => r.status === "Resolved").length;
    const active = dReports.length - solved;
    const totalVotes = dReports.reduce((acc, r) => acc + r.upvotes, 0);

    return {
      name: district,
      Active: active,
      Resolved: solved,
      "Community Votes": totalVotes,
    };
  });

  // Pie Chart category distribution (Resolved ratio)
  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#14B8A6"];
  const pieData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    value: categoryCounts[cat]
  }));

  return (
    <div className="space-y-6">
      {/* Visual Aggregates Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">RESOLVED ISSUES</p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-50">{resolvedReports.length} <span className="text-xs font-normal text-emerald-500">Solved</span></p>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-orange-500 dark:text-orange-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">PEOPLE IMPACTED</p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-50">{totalResidentsHelped.toLocaleString()} <span className="text-xs font-normal text-indigo-500">Helped</span></p>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <Leaf className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">CARBON SAVINGS</p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-50">{totalCarbonSavings} kg <span className="text-xs font-normal text-emerald-500">CO₂ saved</span></p>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-500 dark:text-amber-400 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">CIVIC ENGAGEMENT</p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-50">+{totalUpvotes} <span className="text-xs font-normal text-slate-500">Community verifications</span></p>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category breakdown (Bar chart) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col h-[320px]">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Category Demands</h4>
            <p className="text-[11px] text-slate-400 mb-4">Volume comparison between active issues and resolved initiatives</p>
          </div>

          <div className="flex-1 w-full min-h-0 text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderRadius: "8px",
                    border: "none",
                    color: "#f8fafc",
                    fontSize: "11px",
                  }}
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: "10px", pt: 10 }} />
                <Bar dataKey="Active Issues" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Resolved Issues" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category PIE Chart Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col h-[320px]">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Urgency Distribution</h4>
            <p className="text-[11px] text-slate-400 mb-4">Relative share of town requests overall</p>
          </div>

          <div className="flex-1 min-h-0 relative flex items-center justify-center">
            <div className="w-full h-full text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      borderRadius: "8px",
                      border: "none",
                      color: "#f8fafc",
                      fontSize: "11px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Total value overlaid in pie hole */}
            <div className="absolute top-[45%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <p className="text-2xl font-black text-slate-800 dark:text-slate-100 leading-none">{totalReportsNum}</p>
              <p className="text-[9px] text-slate-400 font-semibold tracking-wider pt-1">REPORTS</p>
            </div>
          </div>

          {/* Miniature Legend inline list */}
          <div className="grid grid-cols-3 gap-1 pt-2 border-t border-t-slate-50 dark:border-t-slate-800">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[9px] text-slate-500 dark:text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap">
                <span className="w-2 h-2 rounded-xs shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                <span className="overflow-hidden text-ellipsis">{d.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* District breakdown (Area charts) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col h-[300px]">
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">District Audit Metrics</h4>
          <p className="text-[11px] text-slate-400 mb-4">Relative citizen reporting, voting validation, and resolution outputs by ward boundaries</p>
        </div>

        <div className="flex-1 w-full min-h-0 text-[10px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={districtPerformanceData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
              <defs>
                <linearGradient id="colorVotes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  borderRadius: "8px",
                  border: "none",
                  color: "#f8fafc",
                  fontSize: "11px",
                }}
              />
              <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: "10px", pt: 10 }} />
              <Area type="monotone" dataKey="Community Votes" stroke="#4F46E5" fillOpacity={1} fill="url(#colorVotes)" strokeWidth={2} />
              <Area type="monotone" dataKey="Resolved" stroke="#10B981" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
