// src/app/api/analytics/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
    });

    if (!user) {
      return NextResponse.json({ error: 'User Nikhil not found' }, { status: 404 });
    }

    const totalJobsDiscovered = await prisma.job.count();

    const matches = await prisma.jobMatch.findMany({
      select: { overallMatchScore: true },
    });

    const totalMatches = matches.length;
    const avgMatchScore =
      totalMatches > 0
        ? Math.round(matches.reduce((acc, m) => acc + m.overallMatchScore, 0) / totalMatches)
        : 0;

    const applications = await prisma.application.findMany({
      where: { userId: user.id },
      select: { stage: true },
    });

    const totalApplied = applications.filter(
      (a) => a.stage === 'APPLIED' || a.stage === 'INTERVIEW' || a.stage === 'OFFER'
    ).length;

    const totalInterviews = applications.filter(
      (a) => a.stage === 'INTERVIEW' || a.stage === 'OFFER'
    ).length;

    const totalOffers = applications.filter((a) => a.stage === 'OFFER').length;

    const interviewRate = totalApplied > 0 ? Math.round((totalInterviews / totalApplied) * 100) : 0;
    const offerRate = totalInterviews > 0 ? Math.round((totalOffers / totalInterviews) * 100) : 0;

    return NextResponse.json({
      success: true,
      analytics: {
        totalJobsDiscovered,
        totalApplied,
        totalInterviews,
        totalOffers,
        interviewRate,
        offerRate,
        avgMatchScore,
        totalPipelineVolume: applications.length,
      },
    });
  } catch (error: any) {
    console.error('Analytics API error:', error);
    return NextResponse.json({ error: 'Failed to calculate analytics', details: error.message }, { status: 500 });
  }
}
