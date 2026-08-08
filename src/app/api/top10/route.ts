// src/app/api/top10/route.ts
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

    const todayStr = new Date().toISOString().split('T')[0];

    const recommendations = await prisma.dailyRecommendation.findMany({
      where: {
        userId: user.id,
      },
      include: {
        jobMatch: {
          include: {
            job: true,
          },
        },
      },
      orderBy: {
        rank: 'asc',
      },
    });

    return NextResponse.json({
      success: true,
      count: recommendations.length,
      recommendations,
    });
  } catch (error: any) {
    console.error('Error fetching top 10 recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recommendations', details: error.message },
      { status: 500 }
    );
  }
}
