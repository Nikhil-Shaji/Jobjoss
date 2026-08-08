// src/lib/ingestion/arbeitnow.ts

export interface ArbeitnowRawJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number;
}

export interface NormalizedIngestedJob {
  externalId: string;
  source: string;
  title: string;
  company: string;
  location: string;
  workArrangement: string;
  employmentType: string;
  salaryRange: string | null;
  postingDate: Date;
  directUrl: string;
  rawDescription: string;
  requiredQualifications: string[];
  preferredQualifications: string[];
  language: string;
}

export async function fetchArbeitnowJobs(): Promise<NormalizedIngestedJob[]> {
  try {
    const response = await fetch('https://www.arbeitnow.com/api/job-board-api', {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'GetNikhilAJob-Automation/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`Arbeitnow API returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawJobs: ArbeitnowRawJob[] = data.data || [];

    const keywords = [
      'engineer', 'engineering', 'python', 'c++', 'hardware', 'hil', 'test', 'automation',
      'mechanical', 'maschinenbau', 'elektromobilität', 'automotive', 'battery', 'werkstudent',
      'masterarbeit', 'mechatronics', 'mechatronik', 'robotics'
    ];

    const filtered = rawJobs.filter((j) => {
      const text = `${j.title} ${j.tags.join(' ')} ${j.location}`.toLowerCase();
      return keywords.some((kw) => text.includes(kw));
    });

    return filtered.map((j) => {
      const isGerman = /[äöüß]|maschinenbau|prüfstand|entwickler|werkstudent|stelle/i.test(`${j.title} ${j.description}`);
      const isThesis = /masterarbeit|thesis/i.test(j.title);
      const isWerkstudent = /werkstudent|working student/i.test(j.title);

      let empType = 'FULL_TIME';
      if (isThesis) empType = 'MASTER_THESIS';
      else if (isWerkstudent) empType = 'WERKSTUDENT';

      const reqQuals = j.tags && j.tags.length > 0 ? j.tags : ['Engineering / Technical Background', 'Python / DAQ Skills'];

      return {
        externalId: j.slug,
        source: 'ARBEITNOW',
        title: j.title,
        company: j.company_name,
        location: j.location || 'Germany',
        workArrangement: j.remote ? 'REMOTE' : 'HYBRID',
        employmentType: empType,
        salaryRange: null,
        postingDate: new Date(j.created_at * 1000),
        directUrl: j.url,
        rawDescription: j.description.replace(/<[^>]*>?/gm, ''), // Strip HTML tags
        requiredQualifications: reqQuals,
        preferredQualifications: ['Electromobility / Automotive Lab Experience', 'German B1/B2'],
        language: isGerman ? 'DE' : 'EN',
      };
    });
  } catch (error: any) {
    console.error('Error fetching jobs from Arbeitnow:', error);
    return [];
  }
}
