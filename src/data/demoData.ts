import { SeniorityTier, ScreenerMode, CareerTrack, PitchTone, ResumeBuilderProfile } from '../types';

export interface DemoPreset {
  id: string;
  label: string;
  companyName: string;
  roleTitle: string;
  careerTrack: CareerTrack;
  seniority: SeniorityTier;
  screenerMode: ScreenerMode;
  pitchTone: PitchTone;
  jobDescription: string;
  resumeBullets: string;
  builderProfile: ResumeBuilderProfile;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'ai-infra-swe',
    label: 'Senior AI Systems Engineer',
    companyName: 'VectorScale AI',
    roleTitle: 'Senior AI Systems & Inference Engineer',
    careerTrack: 'Engineering & AI',
    seniority: 'Senior',
    screenerMode: 'Adversarial Hiring Bar',
    pitchTone: 'Startup Direct',
    jobDescription: `Company: VectorScale AI
Role: Senior AI Systems & Inference Infrastructure Engineer

About the Role:
We are hiring a Senior AI Systems & Inference Infrastructure Engineer to scale our real-time generative AI platform serving over 50M inference queries daily.

Key Responsibilities:
• Architect and benchmark high-throughput LLM serving infrastructure using vLLM, TensorRT-LLM, and Triton Inference Server on GPU clusters.
• Optimize model latency (p99 < 80ms) and GPU memory utilization through speculative decoding, KV-cache quantization, and continuous batching.
• Build low-latency RAG pipelines backed by pgvector, Pinecone, and hybrid lexical search.
• Develop microservices in Python, Go, and FastAPI deployed on Kubernetes (k8s) with Docker and automated CI/CD via GitHub Actions.
• Implement real-time telemetry, distributed tracing, and SLA monitoring using Prometheus, Grafana, and OpenTelemetry.

Required Qualifications:
• 5+ years of software engineering experience with deep expertise in Python, PyTorch, and CUDA profiling.
• Proven production track record deploying LLMs at scale with vLLM or Triton.
• Hands-on mastery of Docker, Kubernetes, AWS, and vector databases (pgvector or Pinecone).`,
    resumeBullets: `• Spearheaded LLM inference optimization on AWS EKS using PyTorch and HuggingFace, reducing p99 latency from 320ms to 95ms (70% speedup) across 12M+ monthly queries.
• Architected asynchronous distributed microservices in Python and FastAPI, handling 14,000 requests/sec with 99.98% uptime across multi-region Kubernetes clusters.
• Worked on data pipeline integration for our enterprise search engine and helped the ML team with model deployments.
• Designed and benchmarked a Redis caching layer for frequent semantic queries, cutting GPU memory overhead by 35% and saving $42,000 in monthly cloud costs.
• Assisted team with vector search evaluation and experimented with various vector similarity metrics.
• Built automated CI/CD pipelines with GitHub Actions and Docker, cutting deployment cycle time from 45 minutes to 7 minutes across 8 microservices.`,
    builderProfile: {
      fullName: 'Alex Rivera',
      headline: 'Senior AI Systems & Infrastructure Engineer',
      email: 'alex.rivera@example.com',
      phone: '(415) 555-0194',
      location: 'San Francisco, CA',
      linkedin: 'linkedin.com/in/alexrivera-ai',
      portfolio: 'github.com/alexrivera',
      summary:
        'Senior AI infrastructure engineer specializing in low-latency model serving, distributed Python/FastAPI microservices, and cloud GPU cost optimization at multi-million query scale.',
      skills: ['Python', 'PyTorch', 'HuggingFace', 'FastAPI', 'Docker', 'Kubernetes', 'AWS', 'Redis', 'GitHub Actions'],
      experienceRole: 'Senior Machine Learning Systems Engineer',
      experienceCompany: 'CloudPulse Labs',
      experiencePeriod: '2022 – Present',
      education: 'B.S. in Computer Science — University of California, Berkeley',
    },
  },
  {
    id: 'senior-pm',
    label: 'Senior Product Manager (PLG)',
    companyName: 'Looma Workspace',
    roleTitle: 'Senior Product Manager, Growth & Activation',
    careerTrack: 'Product & Design',
    seniority: 'Senior',
    screenerMode: 'Recruiter Mode',
    pitchTone: 'Startup Direct',
    jobDescription: `Company: Looma Workspace
Role: Senior Product Manager, Growth & Activation

About the Role:
We are seeking a Senior Product Manager to own our Product-Led Growth (PLG) funnel, self-serve onboarding, and expansion monetization across B2B SaaS teams.

Key Responsibilities:
• Define product strategy, quarterly roadmap, and crisp PRDs grounded in qualitative user research and quantitative funnel analytics.
• Run high-velocity A/B testing and experimentation programs in Amplitude and PostHog to drive activation, retention, and self-serve conversion.
• Partner with Design and Engineering to ship frictionless onboarding flows, pricing/packaging tests, and enterprise upgrade triggers.
• Track North Star KPIs, OKRs, and cohort retention using SQL and partner closely with Marketing on Go-To-Market (GTM) launches.

Required Qualifications:
• 5+ years of product management experience in B2B SaaS or PLG environments.
• Proven track record improving activation, retention, and self-serve monetization via structured experimentation.
• Fluent in Amplitude, Mixpanel, SQL, Figma collaboration, and cross-functional stakeholder management.`,
    resumeBullets: `• Owned self-serve onboarding roadmap for a 180k-MAU B2B SaaS platform, lifting Day-7 team activation from 28% to 41% (+46% relative lift) via 14 A/B experiments in Amplitude.
• Partnered with Pricing and Sales to launch usage-based team tiers, generating $2.1M in incremental self-serve ARR within 2 quarters.
• Worked on quarterly roadmap planning and helped engineering prioritize backlog tickets in Jira.
• Led 35+ customer interviews and usability testing sessions in Figma to redesign workspace invites, cutting time-to-first-value from 19 minutes to 4 minutes.
• Responsible for coordinating GTM launches and writing internal release notes with product marketing.`,
    builderProfile: {
      fullName: 'Jordan Chen',
      headline: 'Senior Product Manager — Product-Led Growth & Monetization',
      email: 'jordan.chen@example.com',
      phone: '(212) 555-0148',
      location: 'New York, NY',
      linkedin: 'linkedin.com/in/jordanchen-pm',
      portfolio: 'jordanchen.pm',
      summary:
        'Data-driven B2B SaaS Product Manager with 6+ years scaling self-serve activation, experimentation programs, and monetization flows across cross-functional engineering and design teams.',
      skills: ['Product Strategy', 'PLG', 'A/B Testing', 'Amplitude', 'SQL', 'Figma', 'Roadmap', 'B2B SaaS', 'Monetization'],
      experienceRole: 'Product Manager, Growth',
      experienceCompany: 'Flowstack Systems',
      experiencePeriod: '2021 – Present',
      education: 'B.A. in Economics — University of Michigan',
    },
  },
  {
    id: 'growth-marketing',
    label: 'Growth Marketing Lead',
    companyName: 'Northbeam Commerce',
    roleTitle: 'Lead Growth & Demand Generation Manager',
    careerTrack: 'Marketing & Growth',
    seniority: 'Lead/Exec',
    screenerMode: 'Recruiter Mode',
    pitchTone: 'Corporate Executive',
    jobDescription: `Company: Northbeam Commerce
Role: Lead Growth & Demand Generation Manager

About the Role:
We are hiring a Lead Growth & Demand Generation Manager to own full-funnel B2B acquisition, paid search/social performance, lifecycle CRM automation, and attribution modeling.

Key Responsibilities:
• Manage $1.5M+ annual paid acquisition across Google Ads, LinkedIn Ads, and Meta Ads with strict CAC, LTV, and ROAS accountability.
• Architect ABM and lifecycle email programs in HubSpot and Salesforce to accelerate pipeline velocity and MQL-to-SQL conversion rate.
• Lead conversion rate optimization (CRO), landing page A/B testing, and multi-touch attribution reporting in GA4.
• Partner with Product Marketing (PMM) and Sales leadership on GTM messaging and quarterly revenue pipeline forecasts.

Required Qualifications:
• 6+ years leading B2B demand generation, paid acquisition, and lifecycle marketing.
• Deep hands-on mastery of HubSpot, Salesforce, Google Ads, LinkedIn Ads, GA4, and SEO/SEM strategy.`,
    resumeBullets: `• Managed $1.8M annual paid search and LinkedIn Ads budget, growing qualified B2B sales pipeline by 64% YoY while cutting blended CAC from $1,420 to $980 (-31%).
• Rebuilt automated lifecycle and ABM nurture sequences in HubSpot and Salesforce, increasing MQL-to-SQL conversion rate from 18% to 29% across 12,000 leads.
• Helped the content team manage social media posts and assisted with webinar logistics.
• Launched a systematic landing page CRO and A/B testing program using GA4, lifting demo request conversion rate by 38% across top 15 commercial pages.
• Worked on quarterly marketing reports for executive leadership.`,
    builderProfile: {
      fullName: 'Priya Nair',
      headline: 'Lead Growth & Demand Generation Manager',
      email: 'priya.nair@example.com',
      phone: '(512) 555-0172',
      location: 'Austin, TX',
      linkedin: 'linkedin.com/in/priyanair-growth',
      portfolio: 'priyanair.co',
      summary:
        'Revenue-focused B2B Growth Leader specializing in multi-million-dollar paid acquisition, HubSpot/Salesforce lifecycle automation, and conversion optimization.',
      skills: ['Demand Generation', 'Google Ads', 'LinkedIn Ads', 'HubSpot', 'Salesforce', 'CRO', 'GA4', 'ABM', 'CAC / LTV'],
      experienceRole: 'Senior Demand Generation Manager',
      experienceCompany: 'CartMetrics Inc.',
      experiencePeriod: '2021 – Present',
      education: 'B.S. in Marketing & Analytics — UT Austin',
    },
  },
];

export const DEMO_BENCHMARK = DEMO_PRESETS[0];
