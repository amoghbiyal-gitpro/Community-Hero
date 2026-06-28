import { useState } from "react";
import ReportMap, { ReportMapProps } from "./ReportMap";
import { Report } from "@/src/types";

const MOCK_DATA: Report[] = [
  {
    id: "rep-001",
    title: "Major Pothole Near Silk Board Junction",
    description: "Deep crater causing severe traffic slowdowns on the outer ring lane. Highly dangerous for two-wheelers.",
    category: "Infrastructure",
    priority: "High",
    status: "In Progress",
    lat: 12.9176,
    lng: 77.6244,
    district: "Bengaluru Urban",
    upvotes: 42,
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=300&q=80",
    reporterName: "Karmanya",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    verifiedBy: [],
    falseFlags: 0,
    falseFlaggedBy: [],
    estimatedImpactPoints: 50
  },
  {
    id: "rep-002",
    title: "Bandra Promenade Streetlight Failure",
    description: "Entire residential walkway dark for 3 consecutive nights. Major safety concern for pedestrians.",
    category: "Safety & Lighting",
    priority: "Medium",
    status: "Reported",
    lat: 19.0435,
    lng: 72.8422,
    district: "Mumbai Suburban",
    upvotes: 18,
    reporterName: "Ananya",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    verifiedBy: [],
    falseFlags: 0,
    falseFlaggedBy: [],
    estimatedImpactPoints: 30
  },
  {
    id: "rep-003",
    title: "Garbage Pile-up Near Karol Bagh Market",
    description: "Commercial waste blocking the pedestrian walkway corridor. Needs urgent municipal clearance.",
    category: "Waste Management",
    priority: "High",
    status: "Reported",
    lat: 28.6442,
    lng: 77.1895,
    district: "New Delhi",
    upvotes: 29,
    reporterName: "Rahul",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    verifiedBy: [],
    falseFlags: 0,
    falseFlaggedBy: [],
    estimatedImpactPoints: 40
  }
];

export default function ReportMapMock(props: Partial<ReportMapProps>) {
  const [reports, setReports] = useState<Report[]>(MOCK_DATA);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const handleVerifyReport = (id: string) => {
    setReports((prev) =>
      prev.map((rep) => (rep.id === id ? { ...rep, status: "Resolved" } : rep))
    );
  };

  return (
    <ReportMap
      reports={reports}
      selectedDistrict={selectedDistrict}
      onSelectDistrict={(district) => {
        setSelectedDistrict(district);
        setSelectedReport(null);
      }}
      onSelectReport={(report) => setSelectedReport(report)}
      selectedReport={selectedReport}
      onVerifyReport={handleVerifyReport}
      {...props}
    />
  );
}

export type { ReportMapProps } from "./ReportMap"; 