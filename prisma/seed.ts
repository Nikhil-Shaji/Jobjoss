// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database for candidate Nikhil...');

  // 1. Create or update User
  const user = await prisma.user.upsert({
    where: { email: 'nikhil@example.com' },
    update: {},
    create: {
      email: 'nikhil@example.com',
      name: 'Nikhil',
    },
  });

  // 2. Create Candidate Profile
  const profile = await prisma.candidateProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      fullName: 'Nikhil',
      email: 'nikhil@example.com',
      phone: '+49 151 00000000',
      location: 'Nuremberg, Germany',
      summary:
        'Mechanical & Electromobility Engineering M.Sc. candidate at FAU Erlangen-Nürnberg. Specialized in hardware-in-the-loop (HIL) testing, Python data analysis, thermodynamics, battery management systems, and test bench automation.',
      university: 'FAU Erlangen-Nürnberg',
      degree: 'M.Sc. Mechanical & Electromobility Engineering',
      languages: JSON.stringify(['English (Fluent / Native-level)', 'German (Intermediate / B1-B2 Working Proficiency)']),
      isApproved: true,
      parsedRaw: JSON.stringify({
        degree: 'M.Sc. Mechanical & Electromobility Engineering',
        university: 'FAU Erlangen-Nürnberg',
        status: 'In Progress (Expected Completion 2026)',
        coreDomains: ['Electromobility', 'Thermodynamics', 'HIL Test Benches', 'Python Engineering Automation'],
      }),
    },
  });

  // 3. Populate Claims
  const claims = [
    // EDUCATION
    {
      category: 'EDUCATION',
      claimText: 'M.Sc. Candidate in Mechanical & Electromobility Engineering at Friedrich-Alexander-Universität Erlangen-Nürnberg (FAU)',
      employer: 'FAU Erlangen-Nürnberg',
      startDate: '2022-10',
      endDate: 'Present',
      isVerified: true,
      hasPlaceholder: false,
    },
    // TECHNICAL SKILLS
    {
      category: 'TECHNICAL_SKILL',
      claimText: 'Python Data Analysis & Systems Automation (Pandas, NumPy, SciPy, Matplotlib)',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'TECHNICAL_SKILL',
      claimText: 'C++ Object-Oriented Programming for Embedded Systems & Automation',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'TECHNICAL_SKILL',
      claimText: 'Hardware-in-the-Loop (HIL) Test Rig Setup & Signal Conditioning',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'TECHNICAL_SKILL',
      claimText: 'Data Acquisition Systems (NI DAQ, LabVIEW Integration, CAN Bus Logging)',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'DOMAIN_SKILL',
      claimText: 'Battery System Thermodynamics & Thermal Management Modeling',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'DOMAIN_SKILL',
      claimText: 'Electromobility Powertrain Dynamics & Electric Motor Control',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'TOOL',
      claimText: 'Autodesk Fusion 360 & SolidWorks CAD Design and FEA Simulation',
      isVerified: true,
      hasPlaceholder: false,
    },
    {
      category: 'TOOL',
      claimText: 'Git Version Control & CI/CD Pipeline Basics',
      isVerified: true,
      hasPlaceholder: false,
    },
    // EXPERIENCE & METRICS (with intentional placeholder for verification warning)
    {
      category: 'EXPERIENCE',
      claimText: 'Developed automated Python scripts to process multi-channel DAQ sensor streams, reducing data processing time',
      employer: 'FAU Electromobility Lab',
      startDate: '2023-04',
      endDate: '2024-03',
      isVerified: false,
      hasPlaceholder: true,
      placeholderDetail: 'Exact percentage of processing time saved is missing (e.g. [X]% reduction)',
    },
    {
      category: 'EXPERIENCE',
      claimText: 'Designed 3D mounting brackets and thermal housing units in Fusion 360 for experimental battery cell test rigs',
      employer: 'Engineering Project Team',
      startDate: '2023-10',
      endDate: '2024-02',
      isVerified: true,
      hasPlaceholder: false,
    },
  ];

  for (const claim of claims) {
    await prisma.resumeClaim.create({
      data: {
        profileId: profile.id,
        ...claim,
      },
    });
  }

  // 4. Create Candidate Preferences
  const scoringWeights = {
    titleAlignment: 20,
    responsibilitiesMatch: 20,
    requiredSkillsMatch: 15,
    transferableSkillsMatch: 10,
    seniorityAlignment: 10,
    industryAlignment: 5,
    locationFit: 5,
    compensationFit: 5,
    resumeEvidenceStrength: 5,
    postingFreshness: 3,
    applicationFriction: 2,
  };

  await prisma.candidatePreference.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      targetRoles: JSON.stringify([
        "Master's Thesis (Masterarbeit)",
        'Electromobility Engineer',
        'Automation & Robotics Engineer',
        'Mechatronics Specialist',
        'Python Data/Systems Engineer',
        'Working Student (Werkstudent)',
      ]),
      targetLocations: JSON.stringify(['Nuremberg', 'Erlangen', 'Munich', 'Stuttgart', 'Remote']),
      preferredIndustries: JSON.stringify(['Electromobility', 'Automotive R&D', 'Robotics & Automation', 'Renewable Energy']),
      minSalary: 0,
      remotePreference: 'HYBRID',
      maxPostingAgeDays: 14,
      minMatchScore: 50,
      prioritizeWorkingStudent: true,
      languagePreference: 'BOTH',
      scoringWeights: JSON.stringify(scoringWeights),
    },
  });

  // 5. Seed Initial Real-World Sample Jobs (Germany / EU focused)
  const sampleJobs = [
    {
      externalId: 'job-de-001',
      source: 'ARBEITNOW',
      title: "Masterarbeit: Development of Hardware-in-the-Loop (HIL) Test Environment for EV Battery Systems",
      company: 'Schaeffler Technologies AG & Co. KG',
      location: 'Herzogenaurach / Erlangen, Germany',
      workArrangement: 'HYBRID',
      employmentType: 'MASTER_THESIS',
      salaryRange: 'Stipend / According to Tarif',
      postingDate: new Date(),
      directUrl: 'https://jobs.schaeffler.com/en/job/herzogenaurach/masterarbeit-hil-battery-testing/1001',
      rawDescription: `We are looking for a dedicated Master's Student (m/w/d) in Electromobility or Mechatronics for a 6-month Masterarbeit at our Herzogenaurach headquarters near Erlangen/Nuremberg.
Key Responsibilities:
- Design and implement automated test scripts in Python for HIL battery management test benches.
- Integrate National Instruments (NI DAQ) hardware modules and CAN bus communication.
- Evaluate thermal and thermodynamic parameters during high-discharge stress cycles.
Requirements:
- Enrolled M.Sc. student in Mechanical Engineering, Electromobility, or Mechatronics at FAU Erlangen-Nürnberg or equivalent.
- Solid Python proficiency (Pandas, NumPy) and experience with DAQ/HIL setups.
- Fluent in English; German language skills are a strong plus.`,
      requiredQualifications: JSON.stringify(['Python', 'HIL Testing', 'NI DAQ', 'M.Sc. Enrollment in Mechanical/Electromobility']),
      preferredQualifications: JSON.stringify(['CAN bus', 'Thermodynamics', 'German B1/B2']),
      language: 'EN',
      isActive: true,
    },
    {
      externalId: 'job-de-002',
      source: 'LEVER',
      title: 'Werkstudent (m/w/d) Test Automation & Electromobility Lab',
      company: 'Siemens Energy',
      location: 'Nuremberg, Germany',
      workArrangement: 'HYBRID',
      employmentType: 'WERKSTUDENT',
      salaryRange: '18€ - 22€ / hr',
      postingDate: new Date(),
      directUrl: 'https://jobs.siemens-energy.com/en_US/careers/JobDetail/Werkstudent-Test-Automation-Nuremberg/2002',
      rawDescription: `Für unseren Standort in Nürnburg suchen wir ab sofort einen Werkstudenten (m/w/d) zur Unterstützung unseres Test-Teams für Leistungselektronik und Elektromobilität.
Aufgaben:
- Automatisierung von Messabläufen mit Python und C++.
- Auswertung von Sensor- und Temperaturdaten aus Prüfstandsmessungen.
- Erstellung von CAD-Modellen in Fusion 360 / SolidWorks für Prüfstandsaufbauten.
Anforderungen:
- Studium des Maschinenbaus, der Elektromobilität oder Mechatronik.
- Gute Kenntnisse in Python (Pandas/NumPy) und C++.
- Deutsch- und Englischkenntnisse.`,
      requiredQualifications: JSON.stringify(['Python', 'C++', 'CAD (Fusion 360)', 'Matrikelbescheinigung']),
      preferredQualifications: JSON.stringify(['Prüfstandserfahrung', 'Deutsch B2']),
      language: 'DE',
      isActive: true,
    },
    {
      externalId: 'job-de-003',
      source: 'REMOTIVE',
      title: 'Python Systems & Data Automation Engineer (Hardware Testing)',
      company: 'Vector Informatik GmbH',
      location: 'Stuttgart / Remote (Germany)',
      workArrangement: 'REMOTE',
      employmentType: 'FULL_TIME',
      salaryRange: '60,000€ - 75,000€',
      postingDate: new Date(),
      directUrl: 'https://vector.com/careers/python-systems-engineer-3003',
      rawDescription: `Vector is looking for a Python Systems & Automation Engineer to develop testing toolchains for electric powertrain control units (ECU).
Responsibilities:
- Build Python automated test suites for CAN, LIN, and Automotive Ethernet.
- Collaborate with electromobility hardware teams to analyze ECU sensor signals.
Requirements:
- Bachelor or Master degree in Engineering, Computer Science, or Mechatronics.
- Proficiency in Python, NumPy, Pandas, and hardware interfacing.`,
      requiredQualifications: JSON.stringify(['Python', 'NumPy', 'Pandas', 'Hardware Interfacing']),
      preferredQualifications: JSON.stringify(['C++', 'CANoe', 'Automotive Protocols']),
      language: 'EN',
      isActive: true,
    },
  ];

  for (const job of sampleJobs) {
    const createdJob = await prisma.job.upsert({
      where: { directUrl: job.directUrl },
      update: {},
      create: job,
    });

    // 6. Calculate & Store Initial Mock Job Match for Seed Data
    const isMasterThesis = createdJob.employmentType === 'MASTER_THESIS';
    const matchScore = isMasterThesis ? 92 : 86;

    const match = await prisma.jobMatch.create({
      data: {
        jobId: createdJob.id,
        overallMatchScore: matchScore,
        interviewPotentialScore: matchScore + 2,
        recommendationCategory: isMasterThesis ? 'BEST_FIT' : 'TRANSFERABLE_FIT',
        whyApply: `Ideal alignment with Nikhil's M.Sc. in Electromobility at FAU and hands-on Python/NI DAQ testing experience. Directly matches local Nuremberg/Erlangen hub.`,
        largestGap: `Requires verification of exact percentage improvement in prior lab projects.`,
        matchingSkills: JSON.stringify(['Python (Pandas/NumPy)', 'HIL Test Benches', 'NI DAQ', 'Thermodynamics']),
        transferableSkills: JSON.stringify(['Fusion 360 CAD', 'C++ Automation', 'Signal Processing']),
        missingRequirements: JSON.stringify([]),
        resumeEvidence: JSON.stringify([
          'M.Sc. Candidate in Mechanical & Electromobility Engineering at FAU Erlangen-Nürnberg',
          'Python Data Analysis & Systems Automation (Pandas, NumPy, SciPy, Matplotlib)',
          'Hardware-in-the-Loop (HIL) Test Rig Setup & Signal Conditioning',
        ]),
        applicationEffort: 'MEDIUM',
        requiresUserVerification: JSON.stringify(['Verify lab project completion date']),
        confidence: 0.94,
      },
    });

    // 7. Seed Daily Recommendation
    await prisma.dailyRecommendation.create({
      data: {
        userId: user.id,
        jobMatchId: match.id,
        rank: isMasterThesis ? 1 : 2,
        date: new Date().toISOString().split('T')[0],
        status: 'RECOMMENDED',
      },
    });
  }

  console.log('Successfully seeded database for candidate Nikhil!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
