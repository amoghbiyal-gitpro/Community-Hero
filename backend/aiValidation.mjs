import { GoogleGenAI, Type } from "@google/genai";
import fs from "fs";

export const mediaGuardrailMiddleware = async (req, res, next) => {
  let fileBuffer = null;

  try {
    // Force SDK parameters to line up with Vertex AI expectations
    // Replace the "const ai = new GoogleGenAI({...})" block in aiValidation.mjs with this:
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    if (!req.file) {
      return res.status(400).json({ isValid: false, reason: "No file uploaded." });
    }

    const mimeType = req.file.mimetype;

    if (req.file.buffer) {
      fileBuffer = req.file.buffer;
    } else if (req.file.path) {
      fileBuffer = fs.readFileSync(req.file.path);
    }

    // --- VERTEX COMPATIBLE INLINE PAYLOAD FOR BOTH IMAGES AND VIDEOS ---
    if (mimeType.startsWith("image/") || mimeType.startsWith("video/")) {
      var mediaPayload = {
        inlineData: {
          data: fileBuffer.toString("base64"),
          mimeType: mimeType
        }
      };
    } else {
      if (req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ isValid: false, reason: "Unsupported media format parameters." });
    }

    // --- STRUCTURAL DATA PROMPT INJECTION ---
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
        Respond strictly in minified JSON format matching the schema provided.`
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

    // Clean up local temp disk files immediately
    if (req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

    const aiResult = JSON.parse(response.text);

    if (!aiResult.isValid) {
      return res.status(422).json({ success: false, reason: aiResult.reason });
    }

    req.aiAnalysis = aiResult;
    req.aiResult = {
      category: aiResult.category || "Infrastructure",
      aiDescription: aiResult.reason || "Civic hazard validated by AI node."
    };

    next();

  } catch (error) {
    console.error("AI Cookbook Engine Error:", error);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(500).json({ success: false, reason: "Error analyzing the uploaded file." });
  }
}; 