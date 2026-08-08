// scripts/run-ingestion.ts
import { PrismaClient } from '@prisma/client';
import { fetchArbeitnowJobs } from '../src/lib/ingestion/arbeitnow';
import { fetchPlaywrightJobs } from '../src/lib/ingestion/playwright';
import { scoreJobWithGemini } from '../src/lib/scoring/engine';

const prisma = new PrismaClient();

async function runIngestion() {
  console.log('🚀 Starting Automated Job Ingestion & Gemini Scoring Engine for Nikhil...');

  const user = await prisma.user.findFirst({
    where: { name: 'Nikhil' },
    include: {
      profile: {
        include: { claims: true },
      },
    },
  });

  if (!user || !user.profile) {
    console.error('❌ User Nikhil or profile not found. Run "npx prisma db seed" first.');
    process.exit(1);
  }

  const verifiedClaims = user.profile.claims.filter((c) => c.isVerified).map((c) => c.claimText);

  const profileContext = {
    name: user.name,
    degree: user.profile.degree,
    university: user.profile.university,
    verifiedClaims,
  };

  // 1. Fetch from Arbeitnow Free API
  console.log('📡 [Source 1/2] Fetching Arbeitnow API engineering jobs...');
  const arbeitnowJobs = await fetchArbeitnowJobs();

  // 2. Fetch from Local Playwright Scraper
  console.log('📡 [Source 2/2] Running Playwright Headless Browser Scraper...');
  const playwrightJobs = await fetchPlaywrightJobs();

  // Combine both sources
  const allIngested = [...arbeitnowJobs, ...playwrightJobs];
  console.log(`📥 Combined ${allIngested.length} raw engineering postings across sources.`);

  let newlyIngested = 0;
  const todayStr = new Date().toISOString().split('T')[0];

  for (const jobData of allIngested) {
    const existingJob = await prisma.job.findUnique({
      where: { directUrl: jobData.directUrl },
    });

    if (existingJob) {
      console.log(`⏩ Skipping existing duplicate job: "${jobData.title}" at ${jobData.company}`);
      continue;
    }

    console.log(`⚡ Ingesting & Scoring: "${jobData.title}" (${jobData.source})...`);

    const createdJob = await prisma.job.create({
      data: {
        externalId: jobData.externalId,
        source: jobData.source,
        title: jobData.title,
        company: jobData.company,
        location: jobData.location,
        workArrangement: jobData.workArrangement,
        employmentType: jobData.employmentType,
        salaryRange: jobData.salaryRange,
        postingDate: jobData.postingDate,
        directUrl: jobData.directUrl,
        rawDescription: jobData.rawDescription,
        requiredQualifications: JSON.stringify(jobData.requiredQualifications),
        preferredQualifications: JSON.stringify(jobData.preferredQualifications),
        language: jobData.language,
        isActive: true,
      },
    });

    const scoreResult = await scoreJobWithGemini(createdJob, profileContext);

    const match = await prisma.jobMatch.create({
      data: {
        jobId: createdJob.id,
        overallMatchScore: scoreResult.overallMatchScore,
        interviewPotentialScore: scoreResult.interviewPotentialScore,
        recommendationCategory: scoreResult.recommendationCategory,
        whyApply: scoreResult.whyApply,
        largestGap: scoreResult.largestGap,
        matchingSkills: JSON.stringify(scoreResult.matchingSkills),
        transferableSkills: JSON.stringify(scoreResult.transferableSkills),
        missingRequirements: JSON.stringify(scoreResult.missingRequirements),
        resumeEvidence: JSON.stringify(scoreResult.resumeEvidence),
        applicationEffort: scoreResult.applicationEffort,
        requiresUserVerification: JSON.stringify(scoreResult.requiresUserVerification),
        confidence: scoreResult.confidence,
      },
    });

    const currentRecCount = await prisma.dailyRecommendation.count({
      where: { date: todayStr },
    });

    await prisma.dailyRecommendation.create({
      data: {
        userId: user.id,
        jobMatchId: match.id,
        rank: currentRecCount + 1,
        date: todayStr,
        status: 'RECOMMENDED',
      },
    });

    newlyIngested++;
  }

  console.log(`\n🎉 Success! Ingested & Scored ${newlyIngested} new jobs. Dashboard updated!`);
}

runIngestion()
  .catch((e) => {
    console.error('❌ Ingestion Run Failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
