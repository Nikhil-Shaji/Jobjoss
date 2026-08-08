// src/app/api/crm/route.ts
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

    const applications = await prisma.application.findMany({
      where: {
        userId: user.id,
      },
      include: {
        jobMatch: {
          include: {
            job: true,
          },
        },
        tailoredResume: true,
        coverLetter: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error: any) {
    console.error('Error fetching CRM applications:', error);
    return NextResponse.json({ error: 'Failed to fetch CRM applications', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { applicationId, newStage } = body;

    if (!applicationId || !newStage) {
      return NextResponse.json({ error: 'applicationId and newStage are required' }, { status: 400 });
    }

    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: {
        stage: newStage,
        appliedAt: newStage === 'APPLIED' ? new Date() : undefined,
      },
      include: {
        jobMatch: {
          include: { job: true },
        },
        tailoredResume: true,
        coverLetter: true,
      },
    });

    return NextResponse.json({
      success: true,
      application: updatedApplication,
    });
  } catch (error: any) {
    console.error('Error updating application stage:', error);
    return NextResponse.json({ error: 'Failed to update stage', details: error.message }, { status: 500 });
  }
}
