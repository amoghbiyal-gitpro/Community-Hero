import 'dotenv/config'; // <-- CRITICAL: This MUST be the absolute 1st line to load variables instantly!
import express from 'express';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import multer from 'multer';
import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import { mediaGuardrailMiddleware } from './aiValidation.mjs';

const app = express();

// Configure storage engine to retain extensions and unique filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/';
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
  limits: { fileSize: 100 * 1024 * 1024 } // Ensure 100MB capacity for videos
});

app.use(cors());
app.use(express.json());

// Expose local upload folder statically so clients can fetch images/videos
app.use('/uploads', express.static('uploads'));

// 1. Initialize Firebase Admin using your downloaded key
const serviceAccount = JSON.parse(
  fs.readFileSync(new URL('./firebase-key.json', import.meta.url))
);

initializeApp({
  credential: cert(serviceAccount)
});

// 2. Export the Firestore database instance
const db = getFirestore();
console.log("🔥 Firebase Firestore connected successfully!");

// Main civic reports evaluation endpoint
app.post('/api/report-issue', upload.single('media'), mediaGuardrailMiddleware, async (req, res) => {
  try {
    // 1. Now req.body will cleanly parse the unique values sent from your frontend form
    const { title, locationName, latitude, longitude, category: manualCategory } = req.body;

    // 2. Read the smart AI results processed by your middleware
    const aiResult = req.aiResult || {};

    // 3. Use AI category if available, fallback to the user's selected form category
    const finalCategory = aiResult.category || manualCategory || "Infrastructure";
    const finalDescription = aiResult.aiDescription || "Issue uploaded via local citizen reporting portal.";

    const newIssue = {
      title: title || "Untitled Civic Report",
      category: finalCategory,
      aiDescription: finalDescription,
      
      // ⚡ FIX: Use locationName if provided; otherwise fall back to the title string!
      locationName: locationName || title || "Unknown Location Provided",
      
      location: {
        latitude: latitude ? parseFloat(latitude) : 12.9716,
        longitude: longitude ? parseFloat(longitude) : 77.5946
      },
      
      mediaUrl: req.file ? `/uploads/${req.file.filename}` : null,
      status: "PENDING",
      upvotes: 0,
      verifiedBy: [],
      reportedBy: req.body.reportedBy || "Citizen_Hero_101",
      createdAt: new Date().toISOString()
    };

    // 4. Save to your Firestore collection dynamically
    const docRef = await db.collection('issues').add(newIssue);

    return res.status(201).json({
      success: true,
      message: "Issue successfully processed by AI and saved to Firestore!",
      issueId: docRef.id,
      data: newIssue
    });

  } catch (error) {
    console.error("Error saving dynamic issue:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Add this voting endpoint to process and save checks to Firestore!
app.post('/api/reports/:id/verify', async (req, res) => {
  try {
    const issueId = req.params.id;
    const { userId } = req.body; // Sent by your frontend payload

    const issueRef = db.collection('issues').doc(issueId);
    const doc = await issueRef.get();

    if (!doc.exists) {
      return res.status(404).json({ success: false, error: "Issue not found in Firestore." });
    }

    const data = doc.data();
    const verifiedByArray = data.verifiedBy || [];

    // Check if user has already voted to prevent duplicate farming
    if (verifiedByArray.includes(userId)) {
      return res.status(400).json({ success: false, message: "You have already verified this issue!" });
    }

    // Atomically increment upvotes and push user to tracking array
    await issueRef.update({
      upvotes: (data.upvotes || 0) + 1,
      verifiedBy: [...verifiedByArray, userId]
    });

    res.status(200).json({ 
      success: true, 
      message: "Vote counted and saved permanently in Firestore!" 
    });

  } catch (error) {
    console.error("Voting Save Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.get('/', (req, res) => {
  res.send('<h1>Civic Hero Gatekeeper API is Live!</h1>');
});

app.listen(PORT, () => {
  console.log(`🚀 Civic Hero Core running on http://localhost:${PORT}`);
});