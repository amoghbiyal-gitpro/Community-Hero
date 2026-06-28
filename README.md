<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

Community-Hero: AI-Powered Civic Infrastructure Pipeline
1. Problem Statement
Public Works Departments currently face significant backlogs due to manual reporting and triage inefficiencies. Community-Hero solves this by creating an automated, event-driven pipeline that bridges the gap between citizen-reported infrastructure issues and municipal engineering dashboards.

2. Key Features
-> AI-Driven Triage: Automated analysis of media uploads to classify and validate infrastructure anomalies.

-> Real-time Geo-spatial Mapping: Interactive map interface with precise location pinning for rapid field-team dispatch.

-> Atomic Data Pipeline: Reliable state management using Firestore transactions to ensure data integrity and accurate vote-     tracking.

-> Scalable Architecture: Multi-tenant identity system designed for future-proof Role-Based Access Control (Citizen,            Employee, and Engineer).

3. Technologies Used
Core Development Stack
-> Frontend: React.js, TypeScript, Tailwind CSS

-> Backend: Firebase Firestore (NoSQL), Firebase Cloud Functions (v2), Firebase Authentication

-> Integration: Google Maps & Places API, Axios (for secure Webhook triggers)

References & Standards
-> Developed following official Firebase and Google Maps Platform architectural guidelines for high-performance, secure         civic-tech applications.

4. Getting Started (Run Locally)
Prerequisites: Node.js

-> Install dependencies:
   npm install

-> Configure Environment:
   Set the GEMINI_API_KEY in your .env.local file to your personal Gemini API key.

-> Run the application:
   npm run dev
