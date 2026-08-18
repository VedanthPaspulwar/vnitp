import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Nagpur Traffic Police AI Control Room Backend',
      timestamp: new Date().toISOString(),
    });
  });

  // AI Assistant endpoint using Gemini API
  app.post('/api/gemini/assistant', async (req, res) => {
    try {
      const { query, systemState } = req.body;

      if (!query) {
        return res.status(400).json({ error: 'Query is required' });
      }

      // Check if GEMINI_API_KEY is available
      const apiKey = process.env.GEMINI_API_KEY;

      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const prompt = `
You are the Nagpur Traffic Police Command Center AI Decision Support Assistant.
You assist senior traffic commanders in Nagpur City, Maharashtra, India.
Always answer directly, clearly, professionally, and provide tactical recommendations based on the live system state.

Current Traffic Control Room State:
- Total Key Junctions Monitored: ${systemState?.totalJunctions || 15}
- High Risk Locations: ${systemState?.highRiskCount || 6}
- Active Incidents: ${systemState?.activeIncidentsCount || 7}
- Available Reserve Personnel: ${systemState?.availableOfficers || 12}
- Deployed Officers: ${systemState?.deployedOfficers || 14}
- Key Hotspots: Sitabuldi Junction (Risk 92), Sadar Square (Risk 87), MIHAN Wardha Rd (Risk 84, Unmanned), Medical GMC (Risk 89, Emergency ambulance corridor), Itwari Market (Risk 91), Cotton Market (Risk 86, Unmanned).

User Query: "${query}"

Provide a concise, highly actionable control-room response (2-4 paragraphs or structured bullet points). Emphasize safety, decongestion, officer allocation, and explainability.
`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: prompt,
        });

        return res.json({
          reply: response.text,
          source: 'Gemini 3.7 Flash AI Engine',
        });
      }

      // Fallback local rule-based AI engine if no Gemini API Key is configured
      let simulatedReply = '';
      const q = query.toLowerCase();

      if (q.includes('where should') || q.includes('deploy') || q.includes('personnel')) {
        simulatedReply = `**Deployment Advisory for Nagpur Traffic Police Command Room:**
1. **Sitabuldi Junction (Risk: 92/100, HIGH):** Priority #1. Currently under-covered with only 1 officer. Deploy **4 officers** immediately due to heavy peak congestion and recent two-wheeler collision.
2. **Medical Square (Risk: 89/100, HIGH):** Deploy **4 officers** to secure the critical emergency ambulance corridor and clear illegal auto stands.
3. **MIHAN / Khapri Wardha Rd (Risk: 84/100, HIGH):** **CRITICAL: Currently Unmanned (0 Officers).** Fast-track dispatch of **3 officers** from QRT Reserve to manage heavy freight merging and flyover construction hazard.
4. **Cotton Market Square (Risk: 86/100, HIGH):** Currently unmanned. Dispatch **3 officers** for wholesale truck loading regulation.`;
      } else if (q.includes('sadar') || q.includes('why is sadar')) {
        simulatedReply = `**Sadar Square Risk Diagnostic (Risk Score: 87/100 - HIGH):**
- **Obstruction Factor (+16 pts):** Fallen telecom line and stalled delivery truck blocking north carriageway.
- **Commercial Parking (+19 pts):** Double parking encroachment along Residency Road shopping zone.
- **Pedestrian Density (+14 pts):** High shopping footfall with insufficient zebra crossing marshals.
- **Current Coverage:** 1 Sub-Inspector on site.
- **AI Recommendation:** Dispatch +2 additional officers from North Sector Strike Reserve.`;
      } else if (q.includes('accident') || q.includes('changed after')) {
        simulatedReply = `**Post-Incident Risk Recalculation:**
- At **Sitabuldi Junction**, a collision between a bus and two-wheeler increased local risk from **82 to 92/100**.
- Congestion index surged to **94%** with Munje Square lane constriction.
- The AI algorithm escalated deployment demand from **2 to 4 officers** and triggered a green priority lane warning for emergency response teams.`;
      } else if (q.includes('unmanned') || q.includes('zero')) {
        simulatedReply = `**Unmanned High-Risk Junctions Detected:**
1. **MIHAN / Khapri Wardha Rd (Risk: 84/100):** 0 Officers deployed. Vulnerable to freight accidents.
2. **Cotton Market Square (Risk: 86/100):** 0 Officers deployed. High loading congestion.
3. **Automotive Square Kamptee Rd (Risk: 83/100):** 0 Officers deployed. High-speed highway intersection.
*Recommendation:* Reallocate officers from low-risk zones (e.g. RBI Square surplus) or draw from available 12 QRT officers.`;
      } else {
        simulatedReply = `**Nagpur Traffic Command Intelligence Summary:**
- System is actively tracking 15 major junctions with real-time risk scoring.
- Average response time has improved to **12.4 minutes** under AI deployment vs 18.5 min baseline.
- **Top 3 Critical Focus Areas:** Sitabuldi (92), Itwari Market (91), and Medical GMC Square (89).
- Total Available Reserve Personnel: 12 Officers ready for instant dispatch.`;
      }

      return res.json({
        reply: simulatedReply,
        source: 'Local Control Room Decision Engine',
      });
    } catch (err: any) {
      console.error('Error handling assistant query:', err);
      res.status(500).json({
        error: 'Failed to process request',
        details: err?.message || 'Unknown error',
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nagpur Traffic Police Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
