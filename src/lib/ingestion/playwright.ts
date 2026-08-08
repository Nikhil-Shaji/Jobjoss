// src/lib/ingestion/playwright.ts
import { chromium } from 'playwright';
import { NormalizedIngestedJob } from './arbeitnow';

const TARGET_PORTALS = [
  'https://www.stellenwerk-erlangen-nuernberg.de',
  'https://de.jooble.org',
  'https://de.talent.com',
  'https://www.studyheads.de',
];

const NEGATIVE_KEYWORDS = ['senior', 'sr.', 'sr', 'lead', 'head', 'principal', 'manager', 'director', 'vp', 'chief', 'cleaning', 'haushalt', 'reinigung'];

const POSITIVE_KEYWORDS = [
  'masterarbeit', 'thesis', 'werkstudent', 'working student',
  'automatisierung', 'automation', 'robotics', 'robotik', 'induktiv', 'inductive', 'pruefstand', 'prüfstand',
  'hil', 'daq', 'python', 'c++', 'elektromobilität', 'electromobility', 'ingenieur', 'engineering', 'mechatronik', 'entwickler'
];

export async function fetchPlaywrightJobs(): Promise<NormalizedIngestedJob[]> {
  console.log('🌐 Launching resilient Playwright scraper for German regional & target career portals...');

  const jobs: NormalizedIngestedJob[] = [];
  let browser;

  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 800 },
    });

    for (const portalUrl of TARGET_PORTALS) {
      let page;
      try {
        console.log(`🔍 Navigating to portal: ${portalUrl}`);
        page = await context.newPage();

        // Safe navigation with 18-second timeout
        await page.goto(portalUrl, { waitUntil: 'domcontentloaded', timeout: 18000 });

        // Safe extraction of all anchor elements without throwing DOM errors
        const rawListings = await page.evaluate(() => {
          const results: Array<{ title: string; url: string; snippet: string }> = [];
          const anchors = Array.from(document.querySelectorAll('a'));

          for (const a of anchors) {
            try {
              const href = a.href || '';
              const text = (a.textContent || '').trim().replace(/\s+/g, ' ');
              const parentText = (a.parentElement?.textContent || '').trim().replace(/\s+/g, ' ');

              if (href.startsWith('http') && text.length >= 6 && text.length <= 130) {
                results.push({
                  title: text,
                  url: href,
                  snippet: parentText.slice(0, 300),
                });
              }
            } catch {
              // Ignore individual DOM node evaluation errors
            }
          }
          return results.slice(0, 150);
        });

        for (const item of rawListings) {
          const lowerTitle = item.title.toLowerCase();
          const lowerCombined = `${lowerTitle} ${item.snippet.toLowerCase()}`;

          // 1. Strict Negative Filter: Drop Senior/Lead/Manager roles
          const isSenior = NEGATIVE_KEYWORDS.some((kw) => {
            const regex = new RegExp(`\\b${kw.replace('.', '\\.')}\\b`, 'i');
            return regex.test(lowerTitle);
          });

          if (isSenior) {
            continue;
          }

          // 2. Strict Positive Filter: Keep matching target engineering/student keywords
          const isTargetRole = POSITIVE_KEYWORDS.some((kw) => lowerCombined.includes(kw));

          if (!isTargetRole) {
            continue;
          }

          // Deduplicate
          if (jobs.some((j) => j.directUrl === item.url)) {
            continue;
          }

          const isGerman = /[äöüß]|stellen|werkstudent|stelle|arbeit|prüfstand|unterstützung|aushilfe/i.test(
            `${item.title} ${item.snippet}`
          );
          const isThesis = /masterarbeit|thesis/i.test(item.title);
          const isWerkstudent = /werkstudent|working student|aushilfe|mini-job|minijob|teilzeit/i.test(item.title);

          let empType = 'FULL_TIME';
          if (isThesis) empType = 'MASTER_THESIS';
          else if (isWerkstudent) empType = 'WERKSTUDENT';

          const hostName = extractHostName(portalUrl);

          jobs.push({
            externalId: `pw-${Buffer.from(item.url).toString('base64').substring(0, 16)}`,
            source: `PLAYWRIGHT_${hostName.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`,
            title: item.title,
            company: `${hostName} Partner`,
            location: 'Nuremberg / Erlangen / Remote (Germany)',
            workArrangement: 'HYBRID',
            employmentType: empType,
            salaryRange: null,
            postingDate: new Date(),
            directUrl: item.url,
            rawDescription: item.snippet || `Targeted listing for ${item.title}. Relevant to FAU engineering profile.`,
            requiredQualifications: ['Engineering Background (FAU Erlangen-Nürnberg)', 'Python / Systems Automation'],
            preferredQualifications: ['Electromobility / Inductive Charging / Robotics', 'German Language B1/B2'],
            language: isGerman ? 'DE' : 'EN',
          });

          if (jobs.length >= 30) break; // Safeguard limit per overall run
        }
      } catch (portalError: any) {
        console.warn(`⚠️ Warning: Portal ${portalUrl} skipped due to timeout or network block: ${portalError.message}`);
      } finally {
        if (page) {
          await page.close().catch(() => {});
        }
      }
    }

    console.log(`✅ Resilient Playwright scraping finished. Extracted ${jobs.length} non-senior targeted opportunities.`);
  } catch (error: any) {
    console.error('❌ Playwright Scraper top-level exception:', error.message);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }

  return jobs;
}

function extractHostName(urlStr: string): string {
  try {
    const url = new URL(urlStr);
    return url.hostname.replace('www.', '').split('.')[0];
  } catch {
    return 'RegionalPortal';
  }
}
