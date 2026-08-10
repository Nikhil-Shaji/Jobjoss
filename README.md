# Get Nikhil a Job 🚀
### Zero-Cost, Privacy-First, Human-in-the-Loop AI Job Automation Platform

![Next.js 14](https://img.shields.io/badge/Next.js-14.2.7-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Prisma SQLite](https://img.shields.io/badge/Prisma_SQLite-5.22-2D3748?style=for-the-badge&logo=prisma)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.0_Flash-8E75B5?style=for-the-badge&logo=google)
![Playwright](https://img.shields.io/badge/Playwright-Automated_Scraper-2EAD33?style=for-the-badge&logo=playwright)

**Get Nikhil a Job** is a production-ready, local-first web application designed to automate the discovery, scoring, tailoring, and management of job applications for **Nikhil** (M.Sc. Candidate in Mechanical & Electromobility Engineering at FAU Erlangen-Nürnberg).

The platform operates at **$0.00/month cloud cost** by running 100% locally on your machine with SQLite storage, free EU job feeds, local headless Playwright browser automation, and Google AI Studio's free Gemini API tier with sliding-window rate limiting.

---

## 🌟 Key Features & Core Intelligence

### 1. Truth-Locked Resume Tailoring Engine 🛡️
- **Zero Fabrication Guarantee**: Enforces strict verification against approved `ResumeClaim` records. The AI reorders, selects, and aligns bullet points naturally without ever inventing dates, employers, degrees, metrics, or technical skills.
- **Side-by-Side Diff Visualizer**: Displays raw job qualifications on the left and custom tailored resume bullets on the right with a bullet-by-bullet rationale.
- **1-Click PDF Export**: Clean, print-ready document export.

### 2. Daily Top 10 Dashboard 📊
- **Explainable Fit Scoring (0–100)**: Evaluates job postings using an 11-weighted scoring model (title alignment, responsibilities, required/transferable skills, location fit, seniority).
- **Key Indicators**: Displays color-coded match scores (green $\ge 90\%$, yellow $80-89\%$), 1–2 sentence *Why Apply* reasoning, and a 1-sentence *Largest Gap / Risk* identification.
- **Human-in-the-Loop Safeguards**: Never submits applications or contacts employers without explicit multi-stage user confirmation.

### 3. Dual-Language Cover Letter & Outreach Generator ✉️
- **Native German (DE) & English (EN)**: Generates materials matching the language of the job posting.
- **Cover Letters**: Offers 3 customizable lengths (Short Email Body, Standard 1-Page, Detailed Technical).
- **Outreach Sequences**: Prepares LinkedIn connection requests, recruiter follow-ups, and post-interview thank-you messages across 3 tones (Professional, Conversational, Concise).

### 4. Interactive Job Search CRM 📋
- **Kanban Board**: Drag and track application progression across 6 stages (`MATERIALS_IN_PROGRESS` → `READY_TO_APPLY` → `APPLIED` → `INTERVIEW` → `OFFER` → `REJECTED`).
- **Material Tracking**: Visual indicators confirming generated resume and cover letter status for each role.

### 5. Zero-Cost Multi-Source Job Ingestion 🤖
- **Arbeitnow API Adapter**: Free public feed ingestion for Germany/EU tech and engineering postings.
- **Playwright Regional Scraper**: Headless Chromium scraper targeting regional German portals (e.g. *Stellenwerk Erlangen-Nürnberg*, *Jooble DE*, *Talent.com*, *Studyheads*).
- **Strict Negative Filter**: Automatically filters out senior roles (`Senior`, `Lead`, `Head`, `Manager`, `Director`).
- **Strict Positive Filter**: Prioritizes target entry & student roles (`Masterarbeit`, `Werkstudent`, `Teilzeit`, `Automation`, `Robotics`, `Inductive Charging`, `Python`, `C++`).

### 6. Analytics & Configuration 📈
- **Funnel Tracking**: Metrics displaying total jobs discovered, applications submitted, interview rates, and average match scores.
- **Search Settings**: Configurable target roles, primary German cities (*Nuremberg, Erlangen, Munich, Stuttgart*), and minimum fit score cutoffs.

---

## 🏗️ Architecture & Technology Stack

```
                                +-----------------------------+
                                |  Public German Job Sources  |
                                |  (Arbeitnow API / Feeds)    |
                                +--------------+--------------+
                                               |
                                               v
+------------------------+      +--------------+--------------+
| Local Playwright       | ---> | Zero-Cost Ingestion Engine  |
| Headless Scraper       |      | & Deduplication Pipeline    |
+------------------------+      +--------------+--------------+
                                               |
                                               v
                                +--------------+--------------+      +-------------------------+
                                | Local SQLite Database       | <---> | Gemini 2.0 Flash / LLM  |
                                | (Prisma ORM - dev.db)       |      | + Sliding Rate Limiter  |
                                +--------------+--------------+      +-------------------------+
                                               |
                                               v
                                +--------------+--------------+
                                | Next.js 14 App Router UI    |
                                | Dashboard / Tailor / CRM    |
                                +-----------------------------+
```

- **Framework**: [Next.js 14 (App Router)](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)
- **Database & ORM**: [SQLite](https://www.sqlite.org/) via [Prisma ORM](https://www.prisma.io/)
- **AI Model**: [Google Gemini 2.0 Flash](https://ai.google.dev/) via `@google/generative-ai` SDK
- **Browser Automation**: [Playwright](https://playwright.dev/) (Headless Chromium)
- **Automated Testing**: [Jest](https://jestjs.io/) & `ts-jest`

---

## 📁 Directory Structure

```
jobjos/
├── prisma/
│   ├── schema.prisma           # Complete SQLite database schema
│   └── seed.ts                 # Candidate profile seed (Nikhil, M.Sc. FAU)
├── scripts/
│   ├── run-ingestion.ts        # Standalone job ingestion & Gemini scoring script
│   ├── daily-job-run.bat       # Windows Task Scheduler batch execution script
│   └── deploy-phase10.ps1      # Automated setup script
├── src/
│   ├── app/
│   │   ├── analytics/page.tsx  # Analytics dashboard UI
│   │   ├── api/                # Secure server API routes (top10, tailor, outreach, crm, settings)
│   │   ├── crm/page.tsx        # Kanban CRM board UI
│   │   ├── dashboard/page.tsx  # Daily Top 10 Dashboard UI
│   │   ├── outreach/[id]/      # Cover Letter & Networking Suite UI
│   │   ├── settings/page.tsx   # Preference settings UI
│   │   └── tailor/[id]/        # Truth-Locked Resume Tailor UI
│   └── lib/
│       ├── ingestion/          # Arbeitnow API & Playwright regional scrapers
│       ├── scoring/            # Explainable fit scoring engine & fallback logic
│       └── prisma.ts           # Prisma client singleton
├── __tests__/                  # Guardrail unit & prompt injection tests
├── package.json
└── README.md
```

---

## ⚡ Quick Start & Local Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 1. Installation
Clone the repository and install dependencies:

```powershell
git clone https://github.com/Nikhil-Shaji/Jobjoss.git
cd Jobjoss
npm install
```

### 2. Database Migration & Seeding
Initialize the local SQLite database (`dev.db`) and seed candidate profile data for Nikhil:

```powershell
npx prisma db push
npx prisma db seed
```

### 3. Environment Configuration (Optional)
Copy `.env.example` to `.env`. Add your free Google AI Studio API key if available:

```env
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY="your-free-gemini-api-key-here"
NODE_ENV="development"
```
*(If left blank, the platform automatically activates the built-in deterministic Truth-Lock engine for offline execution).*

### 4. Run Development Server
Start the local web application:

```powershell
npm run dev
```

Open your browser at: 👉 **[http://localhost:3000/dashboard](http://localhost:3000/dashboard)**

---

## ⏰ Automated Daily Ingestion (Windows Task Scheduler)

To run daily job ingestion automatically every morning at 8:00 AM:

1. Open **Windows Task Scheduler** (`taskschd.msc`).
2. Click **Create Basic Task...** and name it `Nikhil Daily Job Ingestion`.
3. Set Trigger to **Daily at 8:00 AM**.
4. Set Action to **Start a program** and browse to:
   `c:\Users\nikhi\OneDrive\Desktop\jobjos\scripts\daily-job-run.bat`
5. Set *Start in*: `c:\Users\nikhi\OneDrive\Desktop\jobjos`

Manual trigger via CLI:
```powershell
set TS_NODE_COMPILER_OPTIONS={"module":"commonjs"}
npx ts-node scripts/run-ingestion.ts
```

---

## 🧪 Automated Testing

Run the guardrail unit test suite (scoring calculations, Truth Lock verifier, prompt injection defense):

```powershell
npm test
```

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).
