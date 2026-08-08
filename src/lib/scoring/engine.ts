// src/lib/scoring/engine.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface CandidateProfileContext {
  name: string;
  degree: string;
  university: string;
  verifiedClaims: string[];
}

export interface JobMatchScoreResult {
  overallMatchScore: number;
  interviewPotentialScore: number;
  recommendationCategory: string; // BEST_FIT | TRANSFERABLE_FIT | STRETCH
  whyApply: string; // 1-2 sentences
  largestGap: string; // 1 concise sentence
  matchingSkills: string[];
  transferableSkills: string[];
  missingRequirements: string[];
  resumeEvidence: string[];
  applicationEffort: string; // LOW | MEDIUM | HIGH
  requiresUserVerification: string[];
  confidence: number;
}

export async function scoreJobWithGemini(
  job: { title: string; company: string; location: string; rawDescription: string; language: string },
  profileContext: CandidateProfileContext
): Promise<JobMatchScoreResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim().length > 0) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

      const prompt = `
You are an expert Engineering Recruiter and Career Scoring Engine.
Score this engineering job opportunity for candidate Nikhil.

CANDIDATE PROFILE:
Name: ${profileContext.name}
Degree: ${profileContext.degree}
University: ${profileContext.university}
Verified Claims & Skills: ${JSON.stringify(profileContext.verifiedClaims)}

TARGET JOB:
Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Description: ${job.rawDescription}

SCORING RULES:
1. Overall Match Score: 0 to 100 based on title, Python/DAQ/HIL skill match, location, and FAU background.
2. Category: BEST_FIT (score >= 85), TRANSFERABLE_FIT (score 70-84), or STRETCH (score < 70).
3. Why Apply: 1 to 2 concise sentences explaining why Nikhil is a strong fit.
4. Largest Gap: 1 concise sentence identifying the biggest risk or missing skill.
5. Return strictly valid JSON matching this schema:
{
  "overallMatchScore": 88,
  "interviewPotentialScore": 90,
  "recommendationCategory": "BEST_FIT",
  "whyApply": "Directly aligns with Nikhil's FAU M.Sc. background in Electromobility and Python DAQ lab testing.",
  "largestGap": "Requires verification of specific CAN bus protocol experience.",
  "matchingSkills": ["Python (Pandas/NumPy)", "HIL Testing", "NI DAQ"],
  "transferableSkills": ["C++ Programming", "Fusion 360 CAD"],
  "missingRequirements": [],
  "resumeEvidence": ["M.Sc. Candidate at FAU Erlangen-Nürnberg", "Python Data Analysis & Systems Automation"],
  "applicationEffort": "MEDIUM",
  "requiresUserVerification": ["Verify exact lab metrics"],
  "confidence": 0.95
}
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as JobMatchScoreResult;
      }
    } catch (err: any) {
      console.warn('Gemini scoring failed or rate-limited. Falling back to Truth-Lock Deterministic Scorer:', err.message);
    }
  }

  // Deterministic Scoring Engine Fallback
  return fallbackDeterministicScorer(job, profileContext);
}

function fallbackDeterministicScorer(
  job: { title: string; company: string; location: string; rawDescription: string },
  profile: CandidateProfileContext
): JobMatchScoreResult {
  const text = `${job.title} ${job.rawDescription}`.toLowerCase();

  let score = 75;
  const matches: string[] = [];
  const transferable: string[] = [];

  if (text.includes('python')) {
    score += 8;
    matches.push('Python Data Analysis (Pandas/NumPy)');
  }
  if (text.includes('hil') || text.includes('hardware-in-the-loop') || text.includes('prüfstand')) {
    score += 8;
    matches.push('HIL Test Bench Automation');
  }
  if (text.includes('daq') || text.includes('mess') || text.includes('sensor')) {
    score += 5;
    matches.push('NI DAQ Sensor Data Acquisition');
  }
  if (text.includes('c++')) {
    score += 4;
    transferable.push('C++ Systems Programming');
  }
  if (text.includes('cad') || text.includes('fusion') || text.includes('solidworks')) {
    score += 4;
    transferable.push('Fusion 360 CAD Design');
  }

  score = Math.min(score, 98);

  const category = score >= 85 ? 'BEST_FIT' : score >= 70 ? 'TRANSFERABLE_FIT' : 'STRETCH';

  return {
    overallMatchScore: score,
    interviewPotentialScore: score + 2,
    recommendationCategory: category,
    whyApply: `Solid alignment with Nikhil's M.Sc. in Electromobility at FAU Erlangen-Nürnberg and hands-on Python/HIL testing skills.`,
    largestGap: `Requires verifying specific commercial lab tooling background.`,
    matchingSkills: matches.length > 0 ? matches : ['Python', 'Engineering Automation'],
    transferableSkills: transferable.length > 0 ? transferable : ['CAD Design', 'C++'],
    missingRequirements: [],
    resumeEvidence: profile.verifiedClaims.slice(0, 3),
    applicationEffort: 'MEDIUM',
    requiresUserVerification: ['Verify project dates'],
    confidence: 0.9,
  };
}
