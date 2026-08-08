// src/app/api/settings/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
      include: { preferences: true },
    });

    if (!user || !user.preferences) {
      return NextResponse.json({ error: 'Candidate preferences not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      preferences: user.preferences,
    });
  } catch (error: any) {
    console.error('Settings API GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { targetRoles, targetLocations, minMatchScore, remotePreference } = body;

    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
      include: { preferences: true },
    });

    if (!user || !user.preferences) {
      return NextResponse.json({ error: 'User or preferences record not found' }, { status: 404 });
    }

    const updated = await prisma.candidatePreference.update({
      where: { id: user.preferences.id },
      data: {
        targetRoles: Array.isArray(targetRoles) ? JSON.stringify(targetRoles) : targetRoles,
        targetLocations: Array.isArray(targetLocations) ? JSON.stringify(targetLocations) : targetLocations,
        minMatchScore: Number(minMatchScore),
        remotePreference: remotePreference || user.preferences.remotePreference,
      },
    });

    return NextResponse.json({
      success: true,
      preferences: updated,
    });
  } catch (error: any) {
    console.error('Settings API PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update settings', details: error.message }, { status: 500 });
  }
}
