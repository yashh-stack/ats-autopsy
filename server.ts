import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Shared server-side Gemini client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function cleanExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// POST /api/parse-resume — Transient in-memory extraction for PDF, DOCX, TXT, MD
app.post('/api/parse-resume', async (req: Request, res: Response) => {
  try {
    const { fileName, mimeType, base64Data } = req.body as {
      fileName?: string;
      mimeType?: string;
      base64Data?: string;
    };

    if (!fileName || !base64Data) {
      return res.status(400).json({ error: 'File name and file contents are required.' });
    }

    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(413).json({ error: 'Resume file exceeds the 10 MB limit.' });
    }

    const ext = path.extname(fileName).toLowerCase();
    let extracted = '';
    let method = 'plain-text';

    if (ext === '.docx' || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer });
      extracted = cleanExtractedText(result.value || '');
      method = 'docx-parser';
    } else if (ext === '.pdf' || mimeType === 'application/pdf') {
      try {
        const pdfResult = await extractText(new Uint8Array(buffer), { mergePages: true });
        extracted = cleanExtractedText(
          Array.isArray(pdfResult.text) ? pdfResult.text.join('\n') : (pdfResult.text || '')
        );
        method = 'pdf-parser';
      } catch (pdfErr) {
        console.warn('Local PDF extraction failed, attempting Gemini fallback:', pdfErr);
      }

      // Fallback to Gemini multimodal extraction for scanned / graphic PDFs
      if (extracted.length < 40 && ai) {
        const geminiResp = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: base64Data,
                },
              },
              {
                text: 'Extract all readable text and experience bullet points from this resume accurately in reading order. Preserve section headings and put each experience bullet on its own line starting with "• ". Return plain text only with no markdown code fences or commentary.',
              },
            ],
          },
        });
        extracted = cleanExtractedText(geminiResp.text || '');
        method = 'gemini-pdf-ocr';
      }
    } else if (ext === '.txt' || ext === '.md' || mimeType?.startsWith('text/')) {
      extracted = cleanExtractedText(buffer.toString('utf-8'));
      method = 'plain-text';
    } else {
      return res.status(400).json({
        error: 'Unsupported file format. Upload a .pdf, .docx, .txt, or .md resume.',
      });
    }

    if (!extracted) {
      return res.status(422).json({
        error: 'No readable text could be extracted from this file. Try uploading a text-based PDF or DOCX.',
      });
    }

    return res.json({
      text: extracted,
      fileName,
      extractedChars: extracted.length,
      method,
    });
  } catch (error: any) {
    console.error('Resume Parse Error:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to parse resume file.',
    });
  }
});

// POST /api/gemini/analyze — Multi-industry Upgrade 2.0 ATS Autopsy
app.post('/api/gemini/analyze', async (req: Request, res: Response) => {
  try {
    const {
      jobDescription,
      resumeText,
      careerTrack = 'Engineering & AI',
      seniority = 'Senior',
      screenerMode = 'Recruiter Mode',
      pitchTone = 'Startup Direct',
      companyName = '',
      roleTitle = '',
    } = req.body;

    if (!jobDescription || !resumeText) {
      return res.status(400).json({ error: 'Job description and resume text are required.' });
    }

    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY not configured on server',
        fallbackNeeded: true,
      });
    }

    const hiringManagerLabel =
      careerTrack === 'Engineering & AI'
        ? 'Engineering Hiring Manager'
        : careerTrack === 'Product & Design'
        ? 'VP / Head of Product or Design'
        : careerTrack === 'Data & Analytics'
        ? 'Head of Data / Analytics Manager'
        : careerTrack === 'Marketing & Growth'
        ? 'VP of Growth / Marketing Lead'
        : careerTrack === 'Sales & Business'
        ? 'VP of Sales / Revenue Leader'
        : 'Operations / Finance Hiring Lead';

    const screenerDirective =
      screenerMode === 'Adversarial Hiring Bar'
        ? `You are a tough, uncompromising Hiring Bar Raiser in ${careerTrack}. Zero fluff or false praise. Expose every dealbreaker omission (knockouts), scrutinize unbacked claims, and deliver surgical Google XYZ rewrites.`
        : `You are an expert Senior Talent Partner & Domain Specialist in ${careerTrack}. Provide clear, constructive, practical ATS screening feedback that helps the candidate quickly close gaps and land interviews.`;

    const toneDirective =
      pitchTone === 'Startup Direct'
        ? 'Outreach tone must be Startup Direct: high-agency, builder-minded, concise, zero corporate jargon, punchy proof-of-work.'
        : 'Outreach tone must be Corporate Executive: polished, strategic, governance-aware, concise, and outcome-oriented.';

    const systemInstruction = `${screenerDirective}
${toneDirective}
CRITICAL RULES:
1. Tailor ALL skills, knockouts, defendable bridges, outreach angles, and interview cross-examination questions specifically to the "${careerTrack}" domain and "${seniority}" level.
2. For fluffAudit items, copy the candidate's weak bullet VERBATIM into "originalBullet" (without adding extra quotes or changing wording) so the UI can perform a 1-click in-place replacement in their resume.
3. Provide realistic, metric-anchored Google XYZ rewrites ("Accomplished [X] as measured by [Y], by doing [Z]") using believable placeholders like [X%] only when the candidate gave zero numbers, or sharpening their existing metrics.
4. For pitches:
   - hiringManagerPitch: addressed to ${hiringManagerLabel}, ~75 words, metric-anchored around a real pain point in the JD.
   - recruiterPitch: under 100 words, maps directly to hard JD requirements and notes immediate readiness.
   - linkedInInMail: strictly 3 punchy sentences with a low-friction CTA.
5. Provide 3 concise, high-ROI "fastestWins" strings telling the user the exact 3 edits that will raise their interview probability fastest.`;

    const prompt = `Perform an ATS Autopsy & Impact Sniper analysis.

CAREER TRACK: ${careerTrack}
TARGET SENIORITY: ${seniority}
SCREENER PERSONA: ${screenerMode}
OUTREACH TONE: ${pitchTone}
KNOWN COMPANY (infer from JD if blank): ${companyName || 'Infer from JD'}
KNOWN ROLE TITLE (infer from JD if blank): ${roleTitle || 'Infer from JD'}

JOB DESCRIPTION:
${jobDescription}

CANDIDATE RESUME:
${resumeText}

Return structured JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.25,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { type: Type.STRING, description: 'Company name inferred from JD or Target Company' },
            roleTitle: { type: Type.STRING, description: 'Specific job role title inferred from JD' },
            hardTechAlignmentScore: {
              type: Type.NUMBER,
              description: 'Score from 0 to 100 measuring domain skill & requirement alignment.',
            },
            seniorityCalibration: {
              type: Type.STRING,
              description: 'Exactly one of: Under-leveled, Calibrated, Over-leveled',
            },
            seniorityRationale: { type: Type.STRING },
            quantifiedImpactScore: {
              type: Type.NUMBER,
              description: 'Percentage (0 to 100) of resume bullets containing measurable impact metrics.',
            },
            executiveVerdict: { type: Type.STRING },
            fastestWins: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Top 3 highest-leverage concrete actions to increase match score fast.',
            },
            matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            knockouts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  requirement: { type: Type.STRING },
                  severity: { type: Type.STRING, description: 'CRITICAL_KNOCKOUT or HIGH_RISK' },
                  whyItDisqualifies: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                },
                required: ['requirement', 'severity', 'whyItDisqualifies', 'recommendation'],
              },
            },
            defendableGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  missingSkill: { type: Type.STRING },
                  adjacentCandidateSkill: { type: Type.STRING },
                  bridgeArgument: { type: Type.STRING },
                },
                required: ['missingSkill', 'adjacentCandidateSkill', 'bridgeArgument'],
              },
            },
            fluffAudit: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  originalBullet: { type: Type.STRING },
                  detectedWeakness: { type: Type.STRING },
                  xyzRewrite: { type: Type.STRING },
                  impactGain: { type: Type.STRING },
                },
                required: ['id', 'originalBullet', 'detectedWeakness', 'xyzRewrite', 'impactGain'],
              },
            },
            pitches: {
              type: Type.OBJECT,
              properties: {
                hiringManagerPitch: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    targetWordCount: { type: Type.NUMBER },
                    actualWordCount: { type: Type.NUMBER },
                    content: { type: Type.STRING },
                    focus: { type: Type.STRING },
                  },
                  required: ['title', 'targetWordCount', 'actualWordCount', 'content', 'focus'],
                },
                recruiterPitch: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    targetWordCount: { type: Type.NUMBER },
                    actualWordCount: { type: Type.NUMBER },
                    content: { type: Type.STRING },
                    focus: { type: Type.STRING },
                  },
                  required: ['title', 'targetWordCount', 'actualWordCount', 'content', 'focus'],
                },
                linkedInInMail: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    sentencesCount: { type: Type.NUMBER },
                    content: { type: Type.STRING },
                    focus: { type: Type.STRING },
                  },
                  required: ['title', 'sentencesCount', 'content', 'focus'],
                },
              },
              required: ['hiringManagerPitch', 'recruiterPitch', 'linkedInInMail'],
            },
            interviewDrills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  weakClaim: { type: Type.STRING },
                  grillQuestion: { type: Type.STRING },
                  whyInterviewerAsks: { type: Type.STRING },
                  recommendedDefense: { type: Type.STRING },
                },
                required: ['id', 'weakClaim', 'grillQuestion', 'whyInterviewerAsks', 'recommendedDefense'],
              },
            },
          },
          required: [
            'companyName',
            'roleTitle',
            'hardTechAlignmentScore',
            'seniorityCalibration',
            'seniorityRationale',
            'quantifiedImpactScore',
            'executiveVerdict',
            'fastestWins',
            'matchedSkills',
            'missingSkills',
            'knockouts',
            'defendableGaps',
            'fluffAudit',
            'pitches',
            'interviewDrills',
          ],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response received from Gemini');
    }

    const parsed = JSON.parse(text);
    const normalizedSeniority =
      parsed.seniorityCalibration === 'Under-leveled' ||
      parsed.seniorityCalibration === 'Over-leveled' ||
      parsed.seniorityCalibration === 'Calibrated'
        ? parsed.seniorityCalibration
        : 'Calibrated';

    // Ensure unique IDs on fluffAudit items
    const fluffAudit = Array.isArray(parsed.fluffAudit)
      ? parsed.fluffAudit.map((item: any, idx: number) => ({
          ...item,
          id: item.id || `fluff-${idx + 1}`,
        }))
      : [];

    return res.json({
      ...parsed,
      seniorityCalibration: normalizedSeniority,
      fluffAudit,
      companyName: companyName || parsed.companyName || 'Target Company',
      roleTitle: roleTitle || parsed.roleTitle || `${seniority} ${careerTrack} Role`,
      careerTrack,
      targetSeniority: seniority,
      screenerMode,
      pitchTone,
      timestamp: Date.now(),
      isAiGenerated: true,
    });
  } catch (error: any) {
    console.error('Gemini Analysis Error:', error);
    return res.status(500).json({
      error: error.message || 'Gemini inference failed',
      fallbackNeeded: true,
    });
  }
});

// Vite Middleware integration for dev server
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATS Autopsy & Impact Sniper running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
