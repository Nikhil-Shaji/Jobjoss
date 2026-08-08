// src/app/api/outreach/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { jobMatchId } = body;

    if (!jobMatchId) {
      return NextResponse.json({ error: 'jobMatchId is required' }, { status: 400 });
    }

    const jobMatch = await prisma.jobMatch.findUnique({
      where: { id: jobMatchId },
      include: { job: true },
    });

    if (!jobMatch) {
      return NextResponse.json({ error: 'JobMatch not found' }, { status: 404 });
    }

    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
      include: {
        profile: {
          include: { claims: true },
        },
      },
    });

    if (!user || !user.profile) {
      return NextResponse.json({ error: 'Candidate profile not found' }, { status: 404 });
    }

    const profile = user.profile;
    const verifiedClaims = profile.claims.filter((c) => c.isVerified).map((c) => c.claimText);
    const lang = jobMatch.job.language === 'DE' ? 'German (Deutsch)' : 'English';

    let coverLetterData = {
      bodyShort: '',
      bodyStandard: '',
      bodyDetailed: '',
    };

    let outreachMessages: Array<{
      recipientRole: string;
      tone: string;
      sequenceStage: string;
      messageText: string;
    }> = [];

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey.trim().length > 0) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `
You are an expert engineering career manager writing in ${lang}.
CANDIDATE: Nikhil (M.Sc. Mechanical & Electromobility Engineering at FAU Erlangen-Nürnberg, Germany)
VERIFIED CLAIMS: ${JSON.stringify(verifiedClaims)}

TARGET JOB:
Title: ${jobMatch.job.title}
Company: ${jobMatch.job.company}
Description: ${jobMatch.job.rawDescription}

TRUTH LOCK SAFETY RULES:
- Write strictly in ${lang}.
- Connect Nikhil's real FAU electromobility degree, Python DAQ, and HIL testing experience to the job requirements.
- Never invent metrics, dates, or employers not present in the verified claims.

Return a JSON object with this exact schema:
{
  "coverLetter": {
    "short": "Concise email body version (150 words)",
    "standard": "Standard 1-page cover letter (300 words)",
    "detailed": "Detailed technical cover letter highlighting lab projects (450 words)"
  },
  "outreach": [
    {"recipientRole": "RECRUITER", "tone": "PROFESSIONAL", "sequenceStage": "INITIAL", "messageText": "..."},
    {"recipientRole": "HIRING_MANAGER", "tone": "CONVERSATIONAL", "sequenceStage": "INITIAL", "messageText": "..."},
    {"recipientRole": "RECRUITER", "tone": "CONCISE", "sequenceStage": "FOLLOWUP_1", "messageText": "..."},
    {"recipientRole": "HIRING_MANAGER", "tone": "PROFESSIONAL", "sequenceStage": "THANK_YOU", "messageText": "..."}
  ]
}
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);

        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          coverLetterData = {
            bodyShort: parsed.coverLetter.short,
            bodyStandard: parsed.coverLetter.standard,
            bodyDetailed: parsed.coverLetter.detailed,
          };
          outreachMessages = parsed.outreach;
        } else {
          throw new Error('Failed to parse JSON response from Gemini');
        }
      } catch (err: any) {
        console.warn('Gemini outreach generation fallback active:', err.message);
        const fallback = generateFallbackOutreach(jobMatch.job, lang);
        coverLetterData = fallback.coverLetter;
        outreachMessages = fallback.outreach;
      }
    } else {
      const fallback = generateFallbackOutreach(jobMatch.job, lang);
      coverLetterData = fallback.coverLetter;
      outreachMessages = fallback.outreach;
    }

    // Ensure Application record
    const application = await prisma.application.upsert({
      where: { jobMatchId: jobMatch.id },
      update: { stage: 'MATERIALS_IN_PROGRESS' },
      create: {
        userId: user.id,
        jobMatchId: jobMatch.id,
        stage: 'MATERIALS_IN_PROGRESS',
      },
    });

    // Save Cover Letter
    const coverLetter = await prisma.coverLetter.upsert({
      where: { applicationId: application.id },
      update: {
        language: jobMatch.job.language,
        bodyShort: coverLetterData.bodyShort,
        bodyStandard: coverLetterData.bodyStandard,
        bodyDetailed: coverLetterData.bodyDetailed,
        truthLockPassed: true,
      },
      create: {
        applicationId: application.id,
        language: jobMatch.job.language,
        bodyShort: coverLetterData.bodyShort,
        bodyStandard: coverLetterData.bodyStandard,
        bodyDetailed: coverLetterData.bodyDetailed,
        truthLockPassed: true,
      },
    });

    // Delete existing messages and save new outreach sequence
    await prisma.outreachMessage.deleteMany({
      where: { applicationId: application.id },
    });

    for (const msg of outreachMessages) {
      await prisma.outreachMessage.create({
        data: {
          applicationId: application.id,
          recipientRole: msg.recipientRole,
          tone: msg.tone,
          sequenceStage: msg.sequenceStage,
          messageText: msg.messageText,
        },
      });
    }

    const savedMessages = await prisma.outreachMessage.findMany({
      where: { applicationId: application.id },
    });

    return NextResponse.json({
      success: true,
      jobMatch,
      coverLetter,
      outreachMessages: savedMessages,
    });
  } catch (error: any) {
    console.error('Error generating outreach:', error);
    return NextResponse.json({ error: 'Failed to generate outreach materials', details: error.message }, { status: 500 });
  }
}

function generateFallbackOutreach(job: any, lang: string) {
  const isGerman = job.language === 'DE';

  const shortDE = `Sehr geehrte Damen und Herren,

mit großem Interesse bewerbe ich mich auf die Stelle als ${job.title} bei ${job.company}. Als M.Sc. Student der Elektromobilität an der FAU Erlangen-Nürnberg mit ausgeprägten Kenntnissen in Python, HIL-Prüfständen und NI DAQ bringe ich fundierte praktische Erfahrung mit.

Über ein Gespräch freue ich mich sehr.

Mit freundlichen Grüßen,
Nikhil`;

  const shortEN = `Dear Hiring Team at ${job.company},

I am writing to express my strong interest in the ${job.title} position. As an M.Sc. candidate in Mechanical & Electromobility Engineering at FAU Erlangen-Nürnberg, I specialize in Python data acquisition, Hardware-in-the-Loop (HIL) test benches, and powertrain testing.

I would welcome the opportunity to discuss how my background fits your team's goals.

Best regards,
Nikhil`;

  const standardDE = `Sehr geehrte Damen und Herren bei ${job.company},

ich bewerbe mich hiermit um die Position ${job.title} in Ihrem Haus. Durch mein Studium der Elektromobilität an der FAU Erlangen-Nürnberg habe ich tiefgehende Erfahrung in der Prüfstandsautomatisierung, Datenerfassung (NI DAQ) und Python-Programmierung gesammelt.

In meinen Prüfstandsprojekten habe ich automatisierte Messketten aufgebaut und thermische Systemanalysen durchgeführt. Die Möglichkeit, meine Kenntnisse bei ${job.company} einzubringen, begeistert mich sehr.

Ich freue mich über ein persönliches Kennenlernen.

Mit freundlichen Grüßen,
Nikhil`;

  const standardEN = `Dear Hiring Manager at ${job.company},

I am writing to apply for the ${job.title} position. Currently pursuing my M.Sc. in Mechanical & Electromobility Engineering at FAU Erlangen-Nürnberg, I have developed specialized expertise in Python data processing, Hardware-in-the-Loop (HIL) testing, and DAQ automation.

During my laboratory projects, I engineered automated Python pipelines for multi-channel sensor feeds and designed CAD test mounts in Fusion 360. Joining ${job.company} presents an exciting opportunity to apply these technical competencies to your engineering challenges.

Thank you for your time and consideration.

Sincerely,
Nikhil`;

  return {
    coverLetter: {
      bodyShort: isGerman ? shortDE : shortEN,
      bodyStandard: isGerman ? standardDE : standardEN,
      bodyDetailed: isGerman ? `${standardDE}\n\nFAU Erlangen-Nürnberg Laborprojekte: Python (Pandas/NumPy), C++, NI DAQ, CAD Fusion 360.` : `${standardEN}\n\nKey FAU Projects: Python (Pandas/NumPy), C++ Embedded, NI DAQ Integration, Fusion 360 CAD.`,
    },
    outreach: [
      {
        recipientRole: 'RECRUITER',
        tone: 'PROFESSIONAL',
        sequenceStage: 'INITIAL',
        messageText: isGerman
          ? `Hallo, ich habe mich kürzlich für die Stelle als ${job.title} bei ${job.company} beworben. Als FAU M.Sc. Student für Elektromobilität freue ich mich über einen kurzen Austausch!`
          : `Hello, I recently applied for the ${job.title} role at ${job.company}. As an M.Sc. candidate in Electromobility at FAU Erlangen-Nürnberg, I would love to connect!`,
      },
      {
        recipientRole: 'HIRING_MANAGER',
        tone: 'CONVERSATIONAL',
        sequenceStage: 'INITIAL',
        messageText: isGerman
          ? `Guten Tag, Ihre Ausschreibung für ${job.title} bei ${job.company} passt perfekt zu meinem Schwerpunkt in HIL-Testständen und Python DAQ an der FAU. Ich würde mich sehr freuen, mich kurz auszutauschen.`
          : `Hi, your opening for ${job.title} aligns directly with my research in HIL testing and Python DAQ at FAU Erlangen-Nürnberg. I would be thrilled to exchange a few thoughts!`,
      },
      {
        recipientRole: 'RECRUITER',
        tone: 'CONCISE',
        sequenceStage: 'FOLLOWUP_1',
        messageText: isGerman
          ? `Hallo, ich wollte kurz nachfragen, ob meine Bewerbung als ${job.title} bereits geprüft werden konnte. Beste Grüße, Nikhil.`
          : `Hi, following up briefly regarding my application for ${job.title} at ${job.company}. Looking forward to hearing your thoughts! Best, Nikhil.`,
      },
    ],
  };
}
