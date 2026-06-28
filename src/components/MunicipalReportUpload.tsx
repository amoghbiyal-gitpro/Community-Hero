import React, { useState, useEffect, useRef } from "react";
import { Camera, Video, Loader2, AlertCircle, CheckCircle } from "lucide-react";

interface MunicipalReportUploadProps {
  lat?: number;
  lng?: number;
  address?: string;
  city?: string;
  pincode?: string;
}

export default function MunicipalReportUpload({
  lat = 12.9716,
  lng = 77.5946,
  address = "M.G. Road, Near Metro Station, Bengaluru",
  city = "Bengaluru",
  pincode = "560001"
}: MunicipalReportUploadProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [detectedCategory, setDetectedCategory] = useState<string | null>(null);

  const [title, setTitle] = useState("Severe Road Pothole Damage");
  const [category, setCategory] = useState("Infrastructure");
  const [locationName, setLocationName] = useState(
    `${address ? address + ", " : ""}${city ? city : ""}${pincode ? " (" + pincode + ")" : ""}` || "M.G. Road, Near Metro Station, Bengaluru"
  );
  const [latitude, setLatitude] = useState(lat);
  const [longitude, setLongitude] = useState(lng);

  useEffect(() => {
    setLatitude(lat);
    setLongitude(lng);
    const fullAddress = `${address ? address + ", " : ""}${city ? city : ""}${pincode ? " (" + pincode + ")" : ""}`;
    setLocationName(fullAddress || "M.G. Road, Near Metro Station, Bengaluru");
  }, [lat, lng, address, city, pincode]);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Core backend submission integration layer
  const uploadAndVerifyMedia = async (file: File, fileType: "image" | "video") => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setDetectedCategory(null);

    // Pack into FormData using the exact key your backend's upload.single('media') expects
    const formData = new FormData();

    // Append text fields first
    formData.append("title", title);
    formData.append("category", category);
    formData.append("locationName", locationName);
    formData.append('latitude', latitude.toString() || "12.9822"); 
    formData.append('longitude', longitude.toString() || "77.6083");

    // Append the file dead last
    formData.append("media", file);

    try {
      // Direct network call to your running node server configuration
      const response = await fetch("/api/report-issue", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      console.log("Backend Response Data:", result);

      // Handle validation failure returned by aiValidation middleware (status 422)
      if (response.status === 422) {
        throw new Error(result.reason || "The uploaded asset failed civic validation parameters.");
      }

      if (!response.ok) {
        throw new Error("Internal server upload error. Please verify backend status logs.");
      }

      // On verification success, enforce mutual exclusivity (either image OR video)
      if (fileType === "image") {
        setImageFile(file);
        setVideoFile(null); // Clear video binary state context
        if (videoInputRef.current) videoInputRef.current.value = ""; // Safely reset native video element anchor
      } else {
        setVideoFile(file);
        setImageFile(null); // Clear image binary state context
        if (imageInputRef.current) imageInputRef.current.value = ""; // Safely reset native image element anchor
      }

      setSuccessMessage(result.message); 
      setDetectedCategory(result.data?.analysis?.category || result.data?.category || "General");

    } catch (error: any) {
      console.error("Verification Blocked:", error.message);
      setErrorMessage(error.message);
      
      // Reset layout configurations on explicit capture failure
      if (fileType === "image") {
        setImageFile(null);
        if (imageInputRef.current) imageInputRef.current.value = "";
      } else {
        setVideoFile(null);
        if (videoInputRef.current) videoInputRef.current.value = "";
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadAndVerifyMedia(file, "image");
    }
  };

  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadAndVerifyMedia(file, "video");
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm transition-colors duration-200">
      <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
        Direct Municipal Integration Portal
      </h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
        Upload clear geo-tagged evidence. Outdated content, portrait reels, or selfies will be automatically intercepted and flagged by the verification node.
      </p>

      {/* MANUAL USER FORM INPUT FIELDS */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">Latitude</label>
          <input 
            type="number" step="any"
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-transparent text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={latitude}
            onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">Longitude</label>
          <input 
            type="number" step="any"
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-transparent text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={longitude}
            onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">Issue Title</label>
          <input 
            type="text"
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-transparent text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Overflowing Garbage Pile"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">Manual Location Address</label>
          <input 
            type="text"
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-transparent text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="e.g., Commercial Street, Bengaluru"
          />
        </div>
      </div>

      {/* Hidden Native Form Element Anchors */}
      <input 
        type="file" 
        accept="image/*" 
        ref={imageInputRef} 
        onChange={handleImageChange} 
        disabled={isAnalyzing}
        className="hidden" 
      />
      <input 
        type="file" 
        accept="video/*" 
        ref={videoInputRef} 
        onChange={handleVideoChange} 
        disabled={isAnalyzing}
        className="hidden" 
      />

      {/* Interactive Tile Dropzone Layout Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          type="button"
          disabled={isAnalyzing}
          onClick={() => imageInputRef.current?.click()}
          className={`group flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all duration-150 relative overflow-hidden ${
            imageFile 
              ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10" 
              : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 bg-zinc-50 dark:bg-zinc-800/40"
          }`}
        >
          {isAnalyzing && imageInputRef.current?.value ? (
            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin mb-2" />
          ) : imageFile ? (
            <Camera className="h-8 w-8 text-emerald-500 mb-2" />
          ) : (
            <Camera className="h-8 w-8 text-zinc-400 group-hover:text-zinc-500 transition-colors mb-2" />
          )}
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {isAnalyzing && imageInputRef.current?.value ? "AI Analyzing..." : imageFile ? "Snapshot Loaded" : "Upload Image"}
          </span>
          <span className="text-xs text-zinc-400 mt-1">PNG, JPG, WebP</span>
        </button>

        <button
          type="button"
          disabled={isAnalyzing}
          onClick={() => videoInputRef.current?.click()}
          className={`group flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all duration-150 ${
            videoFile 
              ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10" 
              : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 bg-zinc-50 dark:bg-zinc-800/40"
          }`}
        >
          {isAnalyzing && videoInputRef.current?.value ? (
            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin mb-2" />
          ) : videoFile ? (
            <Video className="h-8 w-8 text-emerald-500 mb-2" />
          ) : (
            <Video className="h-8 w-8 text-zinc-400 group-hover:text-zinc-500 transition-colors mb-2" />
          )}
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {isAnalyzing && videoInputRef.current?.value ? "Processing Video..." : videoFile ? "Video Track Loaded" : "Upload Video Clip"}
          </span>
          <span className="text-xs text-zinc-400 mt-1">MP4, MOV up to 15s</span>
        </button>
      </div>

      {/* Dynamic Feedback Notification Banners */}
      {isAnalyzing && (
        <div className="flex items-center gap-3 p-3 mb-4 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-xl text-indigo-700 dark:text-indigo-300 text-sm animate-pulse">
          <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" />
          <span>Gemini Guardrail scanning media parameters for target criteria alignment...</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-3 p-4 mb-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl text-red-800 dark:text-red-400 text-sm">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block mb-0.5">Submission Blocked</span>
            {errorMessage}
          </div>
        </div>
      )}

      {successMessage && (
        <div className="flex items-start gap-3 p-4 mb-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-emerald-800 dark:text-emerald-400 text-sm">
          <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block mb-0.5">AI Check Passed</span>
            <span className="text-zinc-600 dark:text-zinc-300 block mb-2 font-normal">"{successMessage}"</span>
            {detectedCategory && (
              <span className="inline-block bg-emerald-100 dark:bg-emerald-900/40 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Auto-Categorized: {detectedCategory}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}