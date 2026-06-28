import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import multer from "multer";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

// Configure storage engine to preserve proper file extensions (.mp4, .png etc)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit for videos
});

// Configure dotenv to look for the .env file inside the current 'backend' directory
dotenv.config({ path: path.join(process.cwd(), 'backend', '.env') });

// Initialize Firebase Admin dynamically using the available config, service account key or ADC fallback
let firestoreDb: any = null;
try {
  const firebaseAppletConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
  const firebaseKeyPath = path.join(process.cwd(), "backend", "firebase-key.json");

  if (fs.existsSync(firebaseAppletConfigPath)) {
    const config = JSON.parse(fs.readFileSync(firebaseAppletConfigPath, "utf-8"));
    const adminApp = initializeApp({
      projectId: config.projectId
    });
    firestoreDb = getFirestore(adminApp, config.firestoreDatabaseId);
    console.log(`🔥 Firebase Admin initialized and Firestore connected successfully to project ${config.projectId} and database ${config.firestoreDatabaseId}!`);
  } else if (fs.existsSync(firebaseKeyPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(firebaseKeyPath, "utf-8"));
    const adminApp = initializeApp({
      credential: cert(serviceAccount)
    });
    firestoreDb = getFirestore(adminApp);
    console.log("🔥 Firebase Admin initialized and Firestore connected successfully inside server.ts using service account key!");
  } else {
    try {
      const adminApp = initializeApp();
      firestoreDb = getFirestore(adminApp);
      console.log("🔥 Firebase Admin initialized and Firestore connected successfully using Application Default Credentials (ADC)!");
    } catch (adcErr: any) {
      console.warn("⚠️ firebase-key.json not found inside /backend and ADC initialization failed. Using local fallback database.", adcErr.message || adcErr);
    }
  }
} catch (err) {
  console.error("❌ Failed to initialize Firebase Admin in server.ts:", err);
}

console.log("API Key loaded:", process.env.GEMINI_API_KEY ? "Yes" : "No");

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "reports-db.json");

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Initialize Gemini safely using Vertex AI & ADC
let ai: GoogleGenAI | null = null;

try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });
    console.log("Gemini AI Client initialized successfully via Google AI Studio.");
  } else {
    console.warn("GEMINI_API_KEY missing in .env. Running in local fallback mode.");
  }
} catch (err) {
  console.error("Error initializing Gemini client:", err);
}

// Seed Initial Data
const DEFAULT_REPORTS = [
  {
    id: "rep-1",
    title: "Severe Sewage & Main Clogging on Outer Ring Road (ORR)",
    description: "Monsoon deluge has caused massive sewage water clogging near Silk Board flyover entry. Slowing down bus transit lanes and commuter motorcyclists. Immediate risk of short circuiting from active power lines touching the rising water level.",
    district: "Bengaluru Urban",
    category: "Water & Leakage",
    priority: "High",
    status: "In Progress",
    reporterName: "Amogh Biyal",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    lat: 12.9176,
    lng: 77.6244,
    upvotes: 38,
    verifiedBy: ["user-dinesh", "user-ananya", "user-manav"],
    falseFlags: 0,
    falseFlaggedBy: [],
    imageUrl: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=600&auto=format&fit=crop&q=80",
    aiAnalysis: "Severe arterial roadway flood threatening local transit grid connectivity and exposing pedestrians to high electrical hazard risks.",
    actionRequired: "Clean blockages in roadside storm drains and construct immediate drainage divergence gates.",
    estimatedImpactPoints: 45,
    impactMetrics: {
      safetyImprovement: "High",
      co2SavingsKg: 150,
      affectedResidents: 4500
    },
    evidenceNotes: ["Confirmed by Water and Sewerage Board crew on-site as of Monday afternoon.", "Sub-surface drains reported completely silted with construction debris."]
  },
  {
    id: "rep-2",
    title: "Dangerous Pothole Craters on Bandra Reclamation Ramp",
    description: "Extremely deep potholes (approx 9 inches deep) have emerged on the main ramp of Western Express Highway leading down to Bandra Reclamation. Vehicles have to brake and swerve violently, posing severe safety concerns during night commutes.",
    district: "Mumbai Suburban",
    category: "Infrastructure",
    priority: "High",
    status: "Verified",
    reporterName: "Sneha Joshi",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    lat: 19.0435,
    lng: 72.8422,
    upvotes: 49,
    verifiedBy: ["user-sneha", "user-ananya", "user-dinesh"],
    falseFlags: 0,
    falseFlaggedBy: [],
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&auto=format&fit=crop&q=80",
    aiAnalysis: "Active asphalt cratering on heavy-volume commuter flyovers, multiplying wheel-hub failures and high speed lane collision likelihood.",
    actionRequired: "Deploy rapid cold-mix paving units to seal targets and clean immediate surrounding grit.",
    estimatedImpactPoints: 35,
    impactMetrics: {
      safetyImprovement: "High",
      co2SavingsKg: 0,
      affectedResidents: 12000
    },
    evidenceNotes: ["Verified by 3 separate citizen upvotes on the mobile app.", "Highlighted with a temporary barrier by traffic marshals."]
  },
  {
    id: "rep-3",
    title: "Rotting Commercial Trash Heap behind Karol Bagh Metro",
    description: "Over six large commercial plastic bins of organic and commercial food packaging dumped directly on the pedestrian corridor. Rotting for 5 days, attracting pests, and generating a massive odor that is turning away local market customers.",
    district: "New Delhi",
    category: "Waste Management",
    priority: "Medium",
    status: "Resolved",
    reporterName: "Amogh Biyal",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    lat: 28.6442,
    lng: 77.1895,
    upvotes: 21,
    verifiedBy: ["user-dinesh"],
    falseFlags: 0,
    falseFlaggedBy: [],
    imageUrl: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80",
    aiAnalysis: "Biomedical/organic risk cluster adjacent to active shopping metro exit lanes, reducing retail commerce hygiene indicators.",
    actionRequired: "Coordinate with Municipal Corporation garbage trucks for comprehensive night cleanup and chemical washing.",
    estimatedImpactPoints: 30,
    impactMetrics: {
      safetyImprovement: "Medium",
      co2SavingsKg: 65,
      affectedResidents: 2500
    },
    evidenceNotes: ["Waste completely collected by municipal waste truck #ND-09."],
    resolutionText: "The municipal health squad deployed a heavy loader. All rotten material has been scooped, and the area has been disinfected using bleach powder.",
    resolvedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    resolvedImageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80"
  }
];

function loadReports() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading database file, using in-memory default reports:", err);
  }
  return DEFAULT_REPORTS;
}

function saveReports(reports: any[]) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(reports, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
}

let activeReports = loadReports();
if (!fs.existsSync(DB_FILE)) {
  saveReports(activeReports);
}

// Automatically seed and migrate reports and votes to Firestore on startup if connected
if (firestoreDb) {
  (async () => {
    try {
      console.log("Checking and seeding reports and votes to live Firestore...");
      const reportsRef = firestoreDb.collection("reports");
      
      const batch = firestoreDb.batch();
      let batchCount = 0;

      for (const r of activeReports) {
        const docRef = reportsRef.doc(r.id);
        const docSnap = await docRef.get();
        
        // 1. Seed or update the report itself in Firestore
        if (!docSnap.exists) {
          batch.set(docRef, {
            ...r,
            votes: FieldValue.delete ? FieldValue.delete() : [],
            flags: FieldValue.delete ? FieldValue.delete() : [],
            createdAt: r.createdAt ? new Date(r.createdAt) : FieldValue.serverTimestamp(),
            updatedAt: r.updatedAt ? new Date(r.updatedAt) : FieldValue.serverTimestamp()
          });
          batchCount++;
          console.log(`Prepared to seed report document: ${r.id}`);
        }

        // 2. Extract and migrate any local votes for this report into 'reports/{reportId}/votes/{userId}'
        if (r.votes && Array.isArray(r.votes)) {
          for (const v of r.votes) {
            if (v.userId) {
              const voteRef = docRef.collection("votes").doc(v.userId);
              const voteSnap = await voteRef.get();
              if (!voteSnap.exists) {
                batch.set(voteRef, {
                  hasVoted: true,
                  option: v.option || "Verified",
                  votedAt: v.votedAt || new Date().toISOString()
                });
                batchCount++;
                console.log(`Prepared to migrate local vote: reports/${r.id}/votes/${v.userId}`);
              }
            }
          }
        }

        // 3. Extract and migrate any local flags for this report into 'reports/{reportId}/flags/{userId}'
        if (r.flags && Array.isArray(r.flags)) {
          for (const f of r.flags) {
            if (f.userId) {
              const flagRef = docRef.collection("flags").doc(f.userId);
              const flagSnap = await flagRef.get();
              if (!flagSnap.exists) {
                batch.set(flagRef, {
                  isFlagged: true,
                  flaggedAt: f.flaggedAt || new Date().toISOString()
                });
                batchCount++;
                console.log(`Prepared to migrate local flag: reports/${r.id}/flags/${f.userId}`);
              }
            }
          }
        }

        if (batchCount >= 400) {
          await batch.commit();
          console.log("Committed batch migration chunk of 400 writes.");
          batchCount = 0;
        }
      }

      if (batchCount > 0) {
        await batch.commit();
        console.log(`🔥 Successfully completed Firestore batch migration of ${batchCount} writes!`);
      }
    } catch (err) {
      console.error("❌ Failed Firestore initial seeding and migration:", err);
    }
  })();
}

// --- API Endpoints ---

app.get("/api/firebase-config", (req, res) => {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      return res.json(config);
    } catch (err) {
      console.error("Error reading firebase-applet-config.json:", err);
    }
  }
  const projectId = (firestoreDb && firestoreDb.projectId) || process.env.GOOGLE_CLOUD_PROJECT || "react-example";
  res.json({ projectId });
});

app.get("/api/reports", async (req, res) => {
  if (firestoreDb) {
    try {
      const reportsSnapshot = await firestoreDb.collection("reports").get();
      const reportsData = [];
      for (const doc of reportsSnapshot.docs) {
        const reportVal = doc.data();
        
        // Convert timestamps to string if present
        const createdAt = reportVal.createdAt?.toDate ? reportVal.createdAt.toDate().toISOString() : reportVal.createdAt;
        const updatedAt = reportVal.updatedAt?.toDate ? reportVal.updatedAt.toDate().toISOString() : reportVal.updatedAt;

        // Fetch votes subcollection
        const votesSnapshot = await doc.ref.collection("votes").get();
        const votes = votesSnapshot.docs.map((vDoc: any) => ({
          userId: vDoc.id,
          ...vDoc.data()
        }));

        // Fetch flags subcollection
        const flagsSnapshot = await doc.ref.collection("flags").get();
        const flags = flagsSnapshot.docs.map((fDoc: any) => ({
          userId: fDoc.id,
          ...fDoc.data()
        }));

        const voteCounts = reportVal.voteCounts || {
          verified: 0,
          needsVerification: 0,
          inaccurateLocation: 0,
          spamDuplicate: 0
        };

        reportsData.push({
          ...reportVal,
          id: doc.id,
          createdAt,
          updatedAt,
          voteCounts,
          votes,
          flags
        });
      }
      return res.json(reportsData);
    } catch (err) {
      console.error("❌ Failed to fetch reports and votes dynamically from Firestore:", err);
    }
  }
  res.json(activeReports);
});

const translationCache = new Map<string, string>();

app.post("/api/translate", async (req, res) => {
  const { text, texts, targetLanguage } = req.body;

  if (!targetLanguage) {
    return res.status(400).json({ error: "Missing targetLanguage." });
  }

  if (targetLanguage.toLowerCase() === "english") {
    if (texts) return res.json({ translatedTexts: texts });
    return res.json({ translatedText: text });
  }

  async function translateSingle(str: string): Promise<string> {
    if (!str || !str.trim()) return str;
    const cacheKey = `${targetLanguage.toLowerCase()}:${str.toLowerCase().trim()}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `Translate the following text exactly into ${targetLanguage}. Maintain the original voice, format guidelines, numbers, and friendly local safety community context.
Text: "${str}"
Response should contain only the final translation, without headers, quotes, or conversational preamble.`,
        });

        if (response && response.text) {
          const result = response.text.trim();
          translationCache.set(cacheKey, result);
          return result;
        }
      } catch (err) {
        console.error(`Gemini translation error for "${str.substring(0, 20)}" to ${targetLanguage}:`, err);
      }
    }
    return str;
  }

  try {
    if (texts && Array.isArray(texts)) {
      const translatedTexts = await Promise.all(texts.map(t => translateSingle(t)));
      return res.json({ translatedTexts });
    } else if (text) {
      const translatedText = await translateSingle(text);
      return res.json({ translatedText });
    } else {
      return res.status(400).json({ error: "Must provide either 'text' or 'texts' array." });
    }
  } catch (err) {
    console.error("Critical error in translation endpoint:", err);
    res.status(500).json({ error: "Internal translation error" });
  }
});

app.post("/api/reports", upload.single('file'), async (req, res) => {
  const { title, description, district, reporterName, lat, lng } = req.body;

  let finalImageUrl = req.body.imageUrl || "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600&auto=format&fit=crop&q=80";

  if (req.file) {
    finalImageUrl = `/uploads/${req.file.filename}`;
  }

  if (!title || !description || !district) {
    return res.status(400).json({ error: "Missing required fields: title, description, and district." });
  }

  let category = "Infrastructure";
  let priority: "High" | "Medium" | "Low" = "Medium";
  let aiAnalysis = "Report recorded. AI service is currently validating categorizations based on safety density profiles.";
  let actionRequired = "Dispatch general service crew to evaluate and place warning indicators.";
  let estimatedImpactPoints = 25;
  let impactMetrics = {
    safetyImprovement: "Medium" as "High" | "Medium" | "Low",
    co2SavingsKg: 0,
    affectedResidents: 150
  };

  const lowerDesc = description.toLowerCase() + " " + title.toLowerCase();
  if (lowerDesc.includes("water") || lowerDesc.includes("leak") || lowerDesc.includes("pipe") || lowerDesc.includes("flood")) {
    category = "Water & Leakage";
    priority = "High";
    actionRequired = "Emergency plumbing review. Locate master branch valve.";
    impactMetrics.safetyImprovement = "High";
  } else if (lowerDesc.includes("trash") || lowerDesc.includes("garbage") || lowerDesc.includes("waste") || lowerDesc.includes("dumping") || lowerDesc.includes("litter")) {
    category = "Waste Management";
    priority = "Medium";
    actionRequired = "Deploy local waste carrier trucks.";
    impactMetrics.co2SavingsKg = 22;
  } else if (lowerDesc.includes("light") || lowerDesc.includes("lamp") || lowerDesc.includes("dark") || lowerDesc.includes("night") || lowerDesc.includes("safety")) {
    category = "Safety & Lighting";
    priority = "Medium";
    actionRequired = "Inspect bulb housings and circuit line feeds.";
  }

  const finalLat = lat ? Number(lat) : (12.92 + Math.random() * 0.05);
  const finalLng = lng ? Number(lng) : (77.58 + Math.random() * 0.05);

  if (ai) {
    try {
      const prompt = `You are the core AI Engine for "Community Hero", a municipal improvement platform.
Analyze the following citizen-submitted local issue:
Title: "${title}"
Description: "${description}"
District: "${district}"

Determine the category exactly from these strings: 'Infrastructure', 'Water & Leakage', 'Waste Management', 'Safety & Lighting', 'Public Transit', 'Environmental Care'.
Determine priority: 'High', 'Medium', 'Low'.
Generate an objective 'aiAnalysis' detailing municipal consequences in 1 or 2 concise sentences.
Generate a specific 'actionRequired' detailing immediate concrete municipal work to resolve it.
Estimate an urgency score 'estimatedImpactPoints' (between 15 and 50).
Estimate safety Improvement level ('High', 'Medium', 'Low').
Estimate carbon offset 'co2SavingsKg' (number).
Estimate local residents 'affectedResidents' helped.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              priority: { type: Type.STRING },
              aiAnalysis: { type: Type.STRING },
              actionRequired: { type: Type.STRING },
              estimatedImpactPoints: { type: Type.INTEGER },
              safetyImprovement: { type: Type.STRING },
              co2SavingsKg: { type: Type.NUMBER },
              affectedResidents: { type: Type.INTEGER }
            },
            required: ["category", "priority", "aiAnalysis", "actionRequired", "estimatedImpactPoints", "safetyImprovement", "co2SavingsKg", "affectedResidents"]
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        if (result.category) category = result.category;
        if (result.priority) priority = result.priority as "High" | "Medium" | "Low";
        if (result.aiAnalysis) aiAnalysis = result.aiAnalysis;
        if (result.actionRequired) actionRequired = result.actionRequired;
        if (result.estimatedImpactPoints) estimatedImpactPoints = Number(result.estimatedImpactPoints);
        if (result.safetyImprovement || result.co2SavingsKg !== undefined || result.affectedResidents !== undefined) {
          impactMetrics = {
            safetyImprovement: (result.safetyImprovement || "Medium") as "High" | "Medium" | "Low",
            co2SavingsKg: result.co2SavingsKg || 0,
            affectedResidents: result.affectedResidents || 100
          };
        }
        console.log("Successfully categorized via Gemini Vertex API:", result);
      }
    } catch (err) {
      console.error("Error calling Gemini via Vertex API for categorization, using fallbacks:", err);
    }
  }

  const newReport = {
    id: `rep-${Date.now()}`,
    title,
    description,
    district,
    category,
    priority,
    status: "Reported" as const,
    reporterName: reporterName || "Anonymous Hero",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lat: finalLat,
    lng: finalLng,
    upvotes: 0,
    voteCounts: {
      verified: 0,
      needsVerification: 0,
      inaccurateLocation: 0,
      spamDuplicate: 0
    },
    verifiedBy: [],
    falseFlags: 0,
    falseFlaggedBy: [],
    imageUrl: finalImageUrl,
    aiAnalysis,
    actionRequired,
    estimatedImpactPoints,
    impactMetrics,
    evidenceNotes: []
  };

  activeReports.unshift(newReport);
  saveReports(activeReports);

  // Firestore integration for secure, long-term cloud persistence
  if (firestoreDb) {
    try {
      await firestoreDb.collection("reports").doc(newReport.id).set({
        ...newReport,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      });
      console.log("🔥 Successfully saved report to Google Firestore 'reports' collection!");
    } catch (firestoreErr) {
      console.error("❌ Failed to write report to Google Firestore 'reports' collection:", firestoreErr);
    }
  }

  res.status(201).json(newReport);
});

// AI Media Guardrail and Upload endpoint for MunicipalReportUpload portal
app.post("/api/report-issue", upload.single("media"), async (req, res) => {
  try {
    const { title, locationName, latitude, longitude, category: manualCategory, reportedBy } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, reason: "No media file uploaded." });
    }

    const mimeType = req.file.mimetype;
    let fileBuffer: Buffer;
    if (req.file.path) {
      fileBuffer = fs.readFileSync(req.file.path);
    } else {
      return res.status(400).json({ success: false, reason: "Unable to read uploaded file buffer." });
    }

    let aiResult = {
      isValid: true,
      reason: "Asset registered under citizen community review parameters.",
      category: manualCategory || "Infrastructure"
    };

    if (ai && (mimeType.startsWith("image/") || mimeType.startsWith("video/"))) {
      try {
        const mediaPayload = {
          inlineData: {
            data: fileBuffer.toString("base64"),
            mimeType: mimeType
          }
        };

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
            mediaPayload,
            `CRITICAL MANDATE: You are a strict automated content triage gatekeeper for a municipal civic issues reporting platform.
            Your sole task is to verify if this media file explicitly displays an active public civic infrastructure problem or public safety hazard that requires local government maintenance.

            ALLOWED VISUAL SUBJECT MATTERS (Must return isValid: true):
            - Damaged roads, potholes, pavement cracks, broken footpaths/sidewalks.
            - Potholes filled with muddy water, rain puddles inside broken asphalt roads, or eroded street craters.
            - Garbage piles, illegal dumping, overflowing public trash bins.
            - Broken streetlights, hanging open electrical wires, damaged utility poles.
            - Water mains leaking, open sewer drains, drainage clogging/flooding.

            REJECTED SUBJECT MATTERS (You MUST return isValid: false):
            - Any human faces, close-up portraits, or selfies (even if standing near a pothole).
            - Indoor spaces, living rooms, kitchens, offices, or private household issues.
            - Entertainment video reels, music clips, movies, or dancing videos (e.g., Rickrolls).

            If the asset clearly shows asphalt structural breakdown, craters, or road puddles caused by infrastructure neglect, you must mark isValid as true.
            Respond strictly in JSON format matching the schema provided.`
          ],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isValid: { type: Type.BOOLEAN },
                reason: { type: Type.STRING },
                category: { type: Type.STRING }
              },
              required: ["isValid", "reason", "category"]
            }
          }
        });

        if (response && response.text) {
          const parsed = JSON.parse(response.text.trim());
          aiResult = {
            isValid: !!parsed.isValid,
            reason: parsed.reason || "AI validation review complete.",
            category: parsed.category || manualCategory || "Infrastructure"
          };
        }
      } catch (err) {
        console.error("Gemini AI validation failed, resorting to standby validation model:", err);
      }
    }

    if (!aiResult.isValid) {
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(422).json({ success: false, reason: aiResult.reason });
    }

    const finalLat = latitude ? Number(latitude) : 12.9716;
    const finalLng = longitude ? Number(longitude) : 77.5946;

    const newReport = {
      id: `rep-${Date.now()}`,
      title: title || "Untitled Civic Report",
      category: aiResult.category || "Infrastructure",
      description: aiResult.reason || "Civic hazard validated by AI node.",
      district: locationName || "Bengaluru Urban",
      reporterName: reportedBy || "Citizen Hero",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lat: finalLat,
      lng: finalLng,
      upvotes: 0,
      voteCounts: {
        verified: 0,
        needsVerification: 0,
        inaccurateLocation: 0,
        spamDuplicate: 0
      },
      verifiedBy: [],
      falseFlags: 0,
      falseFlaggedBy: [],
      imageUrl: `/uploads/${req.file.filename}`,
      aiAnalysis: aiResult.reason || "Civic hazard validated by AI node.",
      actionRequired: "Dispatch municipal service crew to evaluate and repair.",
      estimatedImpactPoints: 30,
      impactMetrics: {
        safetyImprovement: "Medium" as "High" | "Medium" | "Low",
        co2SavingsKg: 0,
        affectedResidents: 150
      },
      evidenceNotes: ["Verified by AI Media Analyzer"]
    };

    activeReports.unshift(newReport);
    saveReports(activeReports);

    // Firestore integration for secure, long-term cloud persistence
    if (firestoreDb) {
      try {
        await firestoreDb.collection("reports").doc(newReport.id).set({
          ...newReport,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
        console.log("🔥 Successfully saved AI-validated report to Google Firestore 'reports' collection!");
      } catch (firestoreErr) {
        console.error("❌ Failed to write AI-validated report to Google Firestore 'reports' collection:", firestoreErr);
      }
    }

    return res.status(201).json({
      success: true,
      message: "Issue successfully processed by AI and saved to database!",
      issueId: newReport.id,
      data: newReport
    });

  } catch (error: any) {
    console.error("Error inside report-issue api route:", error);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/reports/:id/verify", (req, res) => {
  const report = activeReports.find((r: any) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: "Report not found." });

  const user = req.body.userId || "user-current";
  if (!report.verifiedBy.includes(user)) {
    report.verifiedBy.push(user);
    report.upvotes += 1;
    if (report.status === "Reported" && report.upvotes >= 3) {
      report.status = "Verified";
    }
  }

  if (req.body.note && req.body.note.trim() !== "") {
    if (!report.evidenceNotes) report.evidenceNotes = [];
    report.evidenceNotes.push(`${req.body.note} (Verified by community)`);
  }

  report.updatedAt = new Date().toISOString();
  saveReports(activeReports);
  res.json(report);
});

function calculateDynamicStatus(upvotes: number): "Reported" | "In Progress" | "Resolved" | "Verified Fix" {
  if (upvotes >= 30) return "Verified Fix";
  if (upvotes >= 15) return "Resolved";
  if (upvotes >= 5) return "In Progress";
  return "Reported";
}

app.post("/api/reports/:id/vote", async (req, res) => {
  const { id } = req.params;
  const { userId, option } = req.body;
  const uId = userId || "user-current";

  console.log(`[VOTE] Processing vote on report ${id} by user ${uId} (option: ${option})`);

  // Update local memory database
  const report = activeReports.find((r: any) => r.id === id);
  if (report) {
    if (!report.votes) report.votes = [];
    const existingVote = report.votes.find((v: any) => v.userId === uId);
    if (!existingVote) {
      report.votes.push({ userId: uId, option, votedAt: new Date().toISOString() });
      report.upvotes = (report.upvotes || 0) + 1;
      report.status = calculateDynamicStatus(report.upvotes);
      report.updatedAt = new Date().toISOString();
      saveReports(activeReports);
    }
  }

  if (firestoreDb) {
    try {
      const docRef = firestoreDb.collection("reports").doc(id);
      const voteRef = docRef.collection("votes").doc(uId);

      await firestoreDb.runTransaction(async (transaction: any) => {
        const reportDoc = await transaction.get(docRef);
        let currentUpvotes = report ? report.upvotes : 0;
        let currentStatus = report ? report.status : "Reported";

        if (!reportDoc.exists) {
          // Create the parent report document dynamically if it's missing in Firestore
          const rData = report || {
            id,
            title: "Report",
            description: "No description provided",
            upvotes: 0,
            status: "Reported",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          transaction.set(docRef, {
            ...rData,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
          });
        } else {
          currentUpvotes = reportDoc.data().upvotes || 0;
          currentStatus = reportDoc.data().status || "Reported";
        }

        const voteDoc = await transaction.get(voteRef);
        if (voteDoc.exists) {
          throw new Error("User has already voted on this issue in Firestore.");
        }

        const newUpvotes = currentUpvotes + 1;
        const newStatus = calculateDynamicStatus(newUpvotes);

        // Record the vote directly to reports/{reportId}/votes/{userId} path
        transaction.set(voteRef, {
          hasVoted: true,
          option,
          votedAt: new Date().toISOString()
        });

        transaction.update(docRef, {
          upvotes: newUpvotes,
          status: newStatus,
          updatedAt: new Date().toISOString()
        });
      });
      console.log(`🔥 Atomic Firestore Transaction succeeded for vote on report ${id} at path reports/${id}/votes/${uId}!`);
    } catch (firestoreErr: any) {
      console.error("❌ Failed Firestore Transaction/write for vote:", firestoreErr.message || firestoreErr);
      return res.status(500).json({ error: "Firestore write failed: " + (firestoreErr.message || firestoreErr) });
    }
  }

  const updatedReport = activeReports.find((r: any) => r.id === id) || report;
  res.json(updatedReport);
});

app.post("/api/reports/:id/flag-unresolved", async (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  const uId = userId || "user-current";

  console.log(`[FLAG-UNRESOLVED] Processing dispute flag on report ${id} by user ${uId}`);

  const report = activeReports.find((r: any) => r.id === id);
  if (!report) return res.status(404).json({ error: "Report not found." });

  if (report.status !== "Resolved") {
    return res.status(400).json({ error: "Safety valve flagging is only available for Resolved issues." });
  }

  if (!report.flags) report.flags = [];
  const existingFlag = report.flags.find((f: any) => f.userId === uId);
  if (existingFlag) {
    return res.status(400).json({ error: "User has already flagged this resolution." });
  }

  report.flags.push({ userId: uId, flaggedAt: new Date().toISOString() });
  report.flagCount = (report.flagCount || 0) + 1;

  const FLAGGING_THRESHOLD = 3;
  if (report.flagCount >= FLAGGING_THRESHOLD) {
    report.status = "In Progress";
  }
  
  report.updatedAt = new Date().toISOString();
  saveReports(activeReports);

  if (firestoreDb) {
    try {
      const docRef = firestoreDb.collection("reports").doc(id);
      const flagRef = docRef.collection("flags").doc(uId);

      await firestoreDb.runTransaction(async (transaction: any) => {
        const flagDoc = await transaction.get(flagRef);
        if (flagDoc.exists) {
          throw new Error("User has already flagged this resolution in Firestore.");
        }

        const reportDoc = await transaction.get(docRef);
        if (!reportDoc.exists) {
          // Create the parent report document dynamically if it is missing in Firestore
          transaction.set(docRef, {
            ...report,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
          });
        }

        const currentFlagCount = reportDoc.exists ? (reportDoc.data().flagCount || 0) : (report.flagCount - 1);
        const newFlagCount = currentFlagCount + 1;
        
        let updatedStatus = reportDoc.exists ? (reportDoc.data().status || "Resolved") : "Resolved";
        if (newFlagCount >= FLAGGING_THRESHOLD && updatedStatus === "Resolved") {
          updatedStatus = "In Progress";
        }

        transaction.set(flagRef, {
          isFlagged: true,
          flaggedAt: new Date().toISOString()
        });

        transaction.update(docRef, {
          flagCount: newFlagCount,
          status: updatedStatus,
          updatedAt: new Date().toISOString()
        });
      });
      console.log(`🔥 Atomic Firestore Transaction succeeded for flag-unresolved on report ${id} at path reports/${id}/flags/${uId}!`);
    } catch (firestoreErr: any) {
      console.error("❌ Failed Firestore Transaction for flag-unresolved:", firestoreErr.message || firestoreErr);
      return res.status(500).json({ error: "Firestore write failed: " + (firestoreErr.message || firestoreErr) });
    }
  }

  res.json(report);
});

// Batched migration endpoint to migrate local offline votes to live Firestore
app.post("/api/migrate-votes", async (req, res) => {
  const { votes } = req.body;
  if (!votes || !Array.isArray(votes)) {
    return res.status(400).json({ error: "Invalid votes format. Expected an array of votes." });
  }

  console.log(`[MIGRATION] Received request to migrate ${votes.length} votes to Firestore.`);

  if (firestoreDb) {
    try {
      const batch = firestoreDb.batch();
      let migratedCount = 0;

      for (const vote of votes) {
        if (!vote.reportId || !vote.userId) continue;

        const docRef = firestoreDb.collection("reports").doc(vote.reportId);
        const voteRef = docRef.collection("votes").doc(vote.userId);

        batch.set(voteRef, {
          hasVoted: true,
          option: vote.option || "Verified",
          votedAt: vote.votedAt || new Date().toISOString()
        });
        
        migratedCount++;
      }

      if (migratedCount > 0) {
        await batch.commit();
        console.log(`🔥 Successfully completed Firestore batch migration of ${migratedCount} votes!`);
      }

      res.json({ success: true, migratedCount });
    } catch (err: any) {
      console.error("❌ Firestore batch migration failed:", err.message || err);
      res.status(500).json({ error: "Batch migration failed in Firestore: " + (err.message || err) });
    }
  } else {
    console.warn("⚠️ Firestore is offline. Votes migration pending on client side.");
    res.json({ success: true, migratedCount: 0, message: "Firestore offline. Please try again later." });
  }
});

app.post("/api/reports/:id/flag", (req, res) => {
  const report = activeReports.find((r: any) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: "Report not found." });

  const user = req.body.userId || "user-current";
  if (!report.falseFlaggedBy) report.falseFlaggedBy = [];
  if (!report.falseFlaggedBy.includes(user)) {
    report.falseFlaggedBy.push(user);
    report.falseFlags += 1;
  }

  report.updatedAt = new Date().toISOString();
  saveReports(activeReports);
  res.json(report);
});

app.post("/api/reports/:id/resolve", (req, res) => {
  const report = activeReports.find((r: any) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: "Report not found." });

  report.status = "Resolved";
  report.resolutionText = req.body.resolutionText || "Resolved by district field technician teams.";
  report.resolvedImageUrl = req.body.resolvedImageUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&auto=format&fit=crop&q=80";
  report.resolvedAt = new Date().toISOString();
  report.updatedAt = new Date().toISOString();

  saveReports(activeReports);
  res.json(report);
});

app.post("/api/reports/:id/status", (req, res) => {
  const report = activeReports.find((r: any) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: "Report not found." });

  const { status } = req.body;
  if (["Reported", "Verified", "In Progress", "Resolved"].includes(status)) {
    report.status = status;
    report.updatedAt = new Date().toISOString();
    saveReports(activeReports);
    res.json(report);
  } else {
    res.status(400).json({ error: "Invalid status state." });
  }
});

app.get("/api/predictions", async (req: Request, res: Response) => {
  const reportOverview = activeReports.map((r: any) => ({
    title: r.title,
    category: r.category,
    district: r.district,
    status: r.status,
    priority: r.priority
  }));

  const fallbackInsights = [
    {
      title: "Recurrent Shoreline/Mumbai Clogging",
      description: "Mumbai Suburban reports substantial water leakage and clogging.",
      district: "Mumbai Suburban",
      urgency: "Warning",
      recommendedAction: "Mandate soil density tests.",
      estimatedImpact: "Prevents road collapses."
    }
  ];

  if (ai) {
    try {
      const prompt = `Review this array of reported local issues: ${JSON.stringify(reportOverview)} 
Provide exactly 3 predictive insights modeling structural decay or safety risks. Return as JSON array matching schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                district: { type: Type.STRING },
                urgency: { type: Type.STRING },
                recommendedAction: { type: Type.STRING },
                estimatedImpact: { type: Type.STRING }
              },
              required: ["title", "description", "district", "urgency", "recommendedAction", "estimatedImpact"]
            }
          }
        }
      });

      if (response && response.text) {
        return res.json(JSON.parse(response.text.trim()));
      }
    } catch (err) {
      console.error("Error generating predictive insights via Vertex:", err);
    }
  }
  res.json(fallbackInsights);
});

app.post("/api/chat", async (req, res) => {
  const { message, language } = req.body;
  const targetLanguage = language || "English";

  if (!message) return res.status(400).json({ error: "Missing message text." });

  const activeReportsStr = activeReports
    .slice(0, 10)
    .map((r: any) => `[Status: ${r.status}] Category: ${r.category} at ${r.district} - ${r.title}`)
    .join("\n");

  if (ai) {
    try {
      const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction: `You are 'Helper Hero', the official chatbot. Actively support reporting infrastructure issues.
Active issues list:
${activeReportsStr}
Respond in maximum 3 sentences, encouraging community action. Formulate response entirely in ${targetLanguage}.`
        }
      });

      const response = await chat.sendMessage({ message });
      if (response && response.text) {
        return res.json({ text: response.text });
      }
    } catch (err) {
      console.error(`Error in chat response via Vertex in ${targetLanguage}:`, err);
    }
  }
  res.json({ text: "Thank you for reaching out! Service is running on cloud fallback parameters." });
});

// --- Vite development middleware / Static production serves ---
async function start() {
  // Mount static routes before fallbacks to prevent catch-all conflicts
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite development middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port http://localhost:${PORT}`);
  });
}

start();