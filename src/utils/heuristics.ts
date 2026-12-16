import {
  BulletAudit,
  AutopsyResult,
  SeniorityTier,
  ScreenerMode,
  CareerTrack,
  PitchTone,
} from '../types';

// Modular multi-industry skill taxonomies
export const DOMAIN_TAXONOMIES: Record<CareerTrack, string[]> = {
  'Engineering & AI': [
    'python', 'typescript', 'javascript', 'golang', 'go', 'rust', 'c++', 'java', 'kotlin', 'sql',
    'pytorch', 'tensorflow', 'cuda', 'vllm', 'tensorrt', 'triton', 'huggingface', 'transformers', 'llm', 'rag',
    'langchain', 'pgvector', 'pinecone', 'fine-tuning', 'lora', 'onnx', 'mlops', 'kubeflow', 'mlflow',
    'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'k8s', 'terraform', 'ci/cd', 'github actions',
    'prometheus', 'grafana', 'opentelemetry', 'postgresql', 'postgres', 'redis', 'kafka', 'elasticsearch',
    'react', 'next.js', 'node.js', 'fastapi', 'django', 'grpc', 'graphql', 'microservices', 'distributed systems',
    'system design', 'event-driven', 'oauth', 'security', 'pytest', 'jest',
  ],
  'Product & Design': [
    'product strategy', 'roadmap', 'prd', 'discovery', 'user research', 'a/b testing', 'experimentation',
    'figma', 'design systems', 'wireframing', 'prototyping', 'usability testing', 'accessibility', 'wcag',
    'plg', 'product-led growth', 'activation', 'retention', 'churn', 'funnel', 'onboarding', 'monetization',
    'pricing', 'go-to-market', 'gtm', 'okr', 'okrs', 'kpi', 'kpis', 'jira', 'linear', 'amplitude', 'mixpanel',
    'posthog', 'sql', 'stakeholder management', 'cross-functional', 'b2b', 'saas', 'enterprise', 'api', 'ai',
    'agile', 'scrum', 'prioritization', 'rice', 'north star', 'customer interviews', 'nps',
  ],
  'Data & Analytics': [
    'sql', 'python', 'r', 'dbt', 'snowflake', 'bigquery', 'databricks', 'spark', 'airflow', 'dagster',
    'kafka', 'fivetran', 'looker', 'tableau', 'power bi', 'sigma', 'mode', 'amplitude', 'mixpanel',
    'etl', 'elt', 'data modeling', 'star schema', 'data warehouse', 'data lake', 'data governance',
    'a/b testing', 'causal inference', 'bayesian', 'regression', 'forecasting', 'time series', 'pandas',
    'polars', 'scikit-learn', 'statistics', 'experimentation', 'cohort analysis', 'attribution', 'kpi', 'dashboards',
  ],
  'Marketing & Growth': [
    'seo', 'sem', 'paid search', 'paid social', 'meta ads', 'google ads', 'linkedin ads', 'demand generation',
    'lifecycle marketing', 'crm', 'hubspot', 'marketo', 'braze', 'klaviyo', 'salesforce', 'attribution',
    'cac', 'ltv', 'roas', 'ctr', 'conversion rate', 'cro', 'a/b testing', 'landing pages', 'content strategy',
    'copywriting', 'product marketing', 'pmm', 'positioning', 'messaging', 'go-to-market', 'gtm', 'abm',
    'email marketing', 'retention', 'funnel optimization', 'ga4', 'google analytics', 'plg', 'brand', 'pr',
  ],
  'Sales & Business': [
    'enterprise sales', 'saas sales', 'outbound', 'inbound', 'pipeline', 'quota', 'arr', 'mrr', 'acv',
    'net revenue retention', 'nrr', 'expansion', 'upsell', 'renewals', 'churn', 'meddpicc', 'meddic',
    'sandler', 'challenger', 'salesforce', 'hubspot', 'gong', 'outreach', 'salesloft', 'apollo', 'zoominfo',
    'forecasting', 'negotiation', 'procurement', 'redlines', 'partnerships', 'channel sales', 'alliances',
    'account management', 'customer success', 'qbr', 'executive alignment', 'discovery', 'solution selling',
  ],
  'Operations & Finance': [
    'fp&a', 'financial modeling', 'forecasting', 'budgeting', 'variance analysis', 'p&l', 'ebitda',
    'cash flow', 'gaap', 'sox', 'audit', 'netSuite', 'sap', 'excel', 'sql', 'tableau', 'power bi',
    'unit economics', 'gross margin', 'board reporting', 'fundraising', 'm&a', 'due diligence', 'valuation',
    'supply chain', 'procurement', 'vendor management', 'sla', 'process optimization', 'six sigma', 'lean',
    'erp', 'revops', 'bizops', 'okrs', 'capacity planning', 'risk management', 'compliance', 'treasury',
  ],
};

export const ALL_CAREER_TRACKS: CareerTrack[] = [
  'Engineering & AI',
  'Product & Design',
  'Data & Analytics',
  'Marketing & Growth',
  'Sales & Business',
  'Operations & Finance',
];

// Regex patterns to identify verifiable metrics (Google XYZ style: % / $ / ms / scale / revenue / pipeline)
const METRIC_PATTERNS = [
  /\b\d+(?:\.\d+)?%/g,
  /(?:\$|€|£)\s*\d+(?:,\d{3})*(?:\.\d+)?[kKmMbB]?\+?/g,
  /\b\d+(?:\.\d+)?[kKmMbB]\+?\b/g,
  /\b\d+(?:\.\d+)?\s*(?:ms|milliseconds|seconds|sec|s|μs|hrs|hours|days|weeks|months)\b/gi,
  /\b\d+(?:\.\d+)?x\b/gi,
  /\b\d+[kKmMbB]?\s*(?:QPS|RPS|TPS|ARR|MRR|ACV|ROAS|CAC|LTV|MAU|DAU|NPS)\b/gi,
  /\b\d+(?:,\d{3})*(?:\.\d+)?\+?\s*(?:users|clients|customers|accounts|deals|leads|tenants|engineers|teams|countries|markets|nodes|servers|campaigns|experiments)\b/gi,
  /\b(?:reduced|increased|grew|accelerated|improved|saved|generated|closed|expanded|cut|boosted)\s+by\s+\d+/gi,
  /\b(?:from|to)\s+(?:\$|€|£)?\d+(?:\.\d+)?(?:ms|%|[kKmMbB])?\b/gi,
  /\b\d{2,3}%\s*(?:quota|attainment|retention|uptime|sla|accuracy|conversion)/gi,
];

export const WEAK_VERBS = [
  'worked on',
  'helped',
  'assisted',
  'responsible for',
  'participated in',
  'involved in',
  'handled',
  'contributed to',
  'supported',
  'collaborated with',
  'aided',
  'did',
  'looked into',
  'tasked with',
  'familiar with',
  'gained experience',
  'duties included',
];

export function normalizeBullet(text: string): string {
  return text
    .replace(/^[\s•\-\*\u2022\u25E6\u2023\>]+/, '')
    .replace(/^\d+[\.\)]\s*/, '')
    .trim();
}

export function parseResumeBullets(rawText: string): string[] {
  if (!rawText.trim()) return [];
  return rawText
    .split('\n')
    .map((line) => normalizeBullet(line))
    .filter((line) => line.length > 10);
}

/**
 * Automatically detect the most likely career track from a job description
 */
export function detectCareerTrack(jobDescription: string): CareerTrack {
  if (!jobDescription.trim()) return 'Engineering & AI';
  let bestTrack: CareerTrack = 'Engineering & AI';
  let bestHits = -1;

  for (const track of ALL_CAREER_TRACKS) {
    const hits = extractDomainEntities(jobDescription, track).length;
    if (hits > bestHits) {
      bestHits = hits;
      bestTrack = track;
    }
  }
  return bestTrack;
}

/**
 * Heuristic extraction of Company Name and Role Title from a raw JD
 */
export function inferJobMetadata(jobDescription: string): { companyName: string; roleTitle: string } {
  const lines = jobDescription
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let roleTitle = '';
  let companyName = '';

  const roleMatch = jobDescription.match(
    /(?:seeking\s+(?:a|an)\s+|hiring\s+(?:a|an)\s+|role\s*:\s*|position\s*:\s*|title\s*:\s*)([A-Z][A-Za-z0-9 &\/\-]{4,60}?)(?:\s+(?:to|at|who|with|\.|,|\n))/i
  );
  if (roleMatch?.[1]) {
    roleTitle = roleMatch[1].trim();
  } else if (lines[0] && lines[0].length < 75 && !lines[0].toLowerCase().startsWith('about')) {
    roleTitle = lines[0].replace(/^(job title|role|position)\s*:\s*/i, '').trim();
  }

  const companyMatch = jobDescription.match(
    /(?:company\s*:\s*|at\s+|join\s+)([A-Z][A-Za-z0-9&\.\- ]{1,35}?)(?:\s+(?:is|we|as|to|in|,|\.|\n))/
  );
  if (companyMatch?.[1]) {
    const candidate = companyMatch[1].trim();
    if (!/^(the|our|a|an|this|scale|production|high)/i.test(candidate)) {
      companyName = candidate;
    }
  }

  return {
    companyName: companyName || 'Target Company',
    roleTitle: roleTitle || 'Target Role',
  };
}

export function extractDomainEntities(text: string, track: CareerTrack): string[] {
  const taxonomy = DOMAIN_TAXONOMIES[track] || DOMAIN_TAXONOMIES['Engineering & AI'];
  const found: string[] = [];
  for (const skill of taxonomy) {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9_])${escaped}(?:$|[^a-zA-Z0-9_])`, 'i');
    if (regex.test(text)) {
      if (!found.includes(skill)) found.push(skill);
    }
  }
  return found;
}

export function auditSingleBullet(
  line: string,
  index: number,
  track: CareerTrack = 'Engineering & AI'
): BulletAudit {
  const normalized = normalizeBullet(line);
  if (!normalized) {
    return {
      lineNumber: index + 1,
      raw: line,
      normalized: '',
      hasMetric: false,
      detectedMetrics: [],
      weakVerbs: [],
      hardSkills: [],
      isFluff: false,
    };
  }

  const detectedMetrics: string[] = [];
  for (const regex of METRIC_PATTERNS) {
    const matches = normalized.match(regex);
    if (matches) {
      matches.forEach((m) => {
        if (!detectedMetrics.includes(m)) detectedMetrics.push(m);
      });
    }
  }

  const lower = normalized.toLowerCase();
  const detectedWeakVerbs: string[] = [];
  for (const verb of WEAK_VERBS) {
    if (lower.includes(verb)) {
      detectedWeakVerbs.push(verb);
    }
  }

  const detectedSkills = extractDomainEntities(normalized, track);
  const hasMetric = detectedMetrics.length > 0;
  const isFluff = detectedWeakVerbs.length > 0 || (!hasMetric && normalized.length > 35);

  return {
    lineNumber: index + 1,
    raw: line,
    normalized,
    hasMetric,
    detectedMetrics,
    weakVerbs: detectedWeakVerbs,
    hardSkills: detectedSkills,
    isFluff,
  };
}

export function calculateDeterministicHeuristics(
  jobDescription: string,
  resumeText: string,
  seniority: SeniorityTier,
  track: CareerTrack = 'Engineering & AI'
) {
  const jdSkills = extractDomainEntities(jobDescription, track);
  const resumeBullets = parseResumeBullets(resumeText);
  const resumeAudits = resumeBullets.map((b, i) => auditSingleBullet(b, i, track));
  const resumeSkills = extractDomainEntities(resumeText, track);

  const matchedSkills = jdSkills.filter((s) => resumeSkills.includes(s));
  const missingSkills = jdSkills.filter((s) => !resumeSkills.includes(s));

  const alignmentScore =
    jdSkills.length > 0
      ? Math.round((matchedSkills.length / jdSkills.length) * 100)
      : resumeSkills.length > 0
      ? 68
      : 0;

  const quantifiedCount = resumeAudits.filter((a) => a.hasMetric).length;
  const quantifiedScore =
    resumeAudits.length > 0 ? Math.round((quantifiedCount / resumeAudits.length) * 100) : 0;

  let seniorityStatus: 'Under-leveled' | 'Calibrated' | 'Over-leveled' = 'Calibrated';
  const hasLeadershipScope =
    /\b(?:architected|designed|spearheaded|led|scaled|orchestrated|mentored|owned|directed|launched|negotiated|transformed|drove)\b/i.test(
      resumeText
    );
  const isSeniorPlus = seniority === 'Senior' || seniority === 'Lead/Exec';

  if (isSeniorPlus && !hasLeadershipScope && quantifiedScore < 50) {
    seniorityStatus = 'Under-leveled';
  } else if ((seniority === 'Intern' || seniority === 'Junior') && hasLeadershipScope && quantifiedScore > 75) {
    seniorityStatus = 'Over-leveled';
  }

  return {
    jdSkills,
    resumeSkills,
    matchedSkills,
    missingSkills,
    alignmentScore: jdSkills.length > 0 ? Math.min(100, Math.max(8, alignmentScore)) : alignmentScore,
    quantifiedScore,
    quantifiedCount,
    totalBullets: resumeAudits.length,
    seniorityStatus,
    auditedBullets: resumeAudits,
  };
}

/**
 * Generates an instant high-fidelity multi-industry Autopsy payload for live preview or graceful offline fallback.
 */
export function generateHeuristicFallbackAutopsy(
  jobDescription: string,
  resumeText: string,
  seniority: SeniorityTier,
  screenerMode: ScreenerMode,
  track: CareerTrack = 'Engineering & AI',
  pitchTone: PitchTone = 'Startup Direct',
  companyOverride?: string,
  roleOverride?: string
): AutopsyResult {
  const heuristics = calculateDeterministicHeuristics(jobDescription, resumeText, seniority, track);
  const inferred = inferJobMetadata(jobDescription);
  const companyName = companyOverride?.trim() || inferred.companyName;
  const roleTitle = roleOverride?.trim() || inferred.roleTitle;

  const { matchedSkills, missingSkills, alignmentScore, quantifiedScore, quantifiedCount, totalBullets } =
    heuristics;

  const criticalMissing = missingSkills.slice(0, 3);
  const secondaryMissing = missingSkills.slice(3, 6);

  const knockouts = criticalMissing.map((skill) => ({
    requirement: `Demonstrated ownership of ${skill}`,
    severity: 'CRITICAL_KNOCKOUT' as const,
    whyItDisqualifies: `The job posting explicitly calls out "${skill}" as a core qualification, yet the resume contains zero matching signal.`,
    recommendation: `Add a specific outcome-driven bullet or core skill entry showcasing hands-on results with ${skill}.`,
  }));

  const defendableGaps = secondaryMissing.map((skill) => {
    const adjacent = matchedSkills[0] || `core ${track.toLowerCase()} fundamentals`;
    return {
      missingSkill: skill,
      adjacentCandidateSkill: adjacent,
      bridgeArgument: `While "${skill}" is not named verbatim, your proven track record in ${adjacent} demonstrates direct conceptual transferability—frame this bridge explicitly in screening.`,
    };
  });

  const rawBullets = parseResumeBullets(resumeText);
  const fluffAudit = rawBullets
    .map((bullet, idx) => {
      const audit = auditSingleBullet(bullet, idx, track);
      if (audit.isFluff || !audit.hasMetric) {
        const primarySkill = matchedSkills[idx % Math.max(1, matchedSkills.length)] || track;
        const domainRewrite =
          track === 'Product & Design'
            ? `Launched end-to-end ${primarySkill} initiative across 3 cross-functional squads, lifting user activation by 24% and cutting onboarding drop-off by 18% within one quarter.`
            : track === 'Marketing & Growth'
            ? `Scaled multi-channel ${primarySkill} acquisition campaigns with a $120k quarterly budget, lowering blended CAC by 27% while growing qualified pipeline by 42% QoQ.`
            : track === 'Sales & Business'
            ? `Expanded enterprise ${primarySkill} pipeline across 18 strategic accounts, closing $1.4M in net-new ARR at 128% quota attainment with a 32-day shorter sales cycle.`
            : track === 'Data & Analytics'
            ? `Built automated ${primarySkill} reporting and experimentation models across 15M+ events, cutting executive decision turnaround by 60% and uncovering $380k in retention upside.`
            : track === 'Operations & Finance'
            ? `Redesigned quarterly ${primarySkill} forecasting and vendor workflows across 4 business units, improving forecast accuracy to 97.5% and capturing $450k in annualized savings.`
            : `Re-architected core ${primarySkill} workflow to eliminate tail-latency bottlenecks, cutting p99 response times by 38% while sustaining 18k+ daily active requests with 99.95% reliability.`;

        return {
          id: `fluff-${idx + 1}`,
          originalBullet: bullet,
          lineNumber: idx + 1,
          detectedWeakness:
            audit.weakVerbs.length > 0
              ? `Opens with passive phrase "${audit.weakVerbs[0]}" without measurable business outcomes.`
              : 'Lacks verifiable metrics (%, $, latency, or scale) required by modern ATS & hiring rubrics.',
          xyzRewrite: domainRewrite,
          impactGain: '+12–18% quantified impact lift; converts duty statement into proof of ownership.',
        };
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .slice(0, 4);

  const topMatched = matchedSkills.slice(0, 3).join(', ') || `${track.toLowerCase()} execution`;
  const hmTitle =
    track === 'Engineering & AI'
      ? 'Engineering Hiring Manager'
      : track === 'Product & Design'
      ? 'Head of Product / Design'
      : track === 'Data & Analytics'
      ? 'Head of Data & Analytics'
      : track === 'Marketing & Growth'
      ? 'VP of Growth / Marketing'
      : track === 'Sales & Business'
      ? 'VP of Sales / Revenue'
      : 'Operations / Finance Lead';

  const isExecutive = pitchTone === 'Corporate Executive';

  const hmContent = isExecutive
    ? `Dear [Name], I noticed ${companyName} is recruiting a ${roleTitle} to strengthen ${topMatched}. In my recent role, I led cross-functional initiatives delivering 30%+ measurable efficiency gains while maintaining strict operational rigor. Given the strategic priorities outlined in the brief, I would welcome a brief conversation regarding how my background aligns with your 2026 roadmap.`
    : `Hi [Name], saw ${companyName} is hiring a ${roleTitle} to move faster on ${topMatched}. I recently shipped high-impact initiatives in this exact space—driving 30%+ measurable gains without waiting on extra headcount. Happy to share a quick breakdown of what worked (and what didn't) if you have 10 minutes this week.`;

  const recruiterContent = isExecutive
    ? `Hello [Name], I am reaching out regarding the ${roleTitle} opportunity at ${companyName}. My background aligns closely with your core requirements—including hands-on leadership across ${topMatched} and a track record of quantified delivery at the ${seniority} level. I am actively exploring select opportunities and available for an introductory conversation at your convenience.`
    : `Hi [Name], applying for the ${roleTitle} spot at ${companyName} and wanted to skip the inbox pile. Quick fit check: I bring hands-on ${seniority}-level delivery across ${topMatched} with clear revenue/performance numbers to back it up. Available to chat this week—happy to send over my tailored resume right away.`;

  const inMailContent = isExecutive
    ? `Hello [Name], I noticed ${companyName} is hiring a ${roleTitle} focused on ${topMatched}. My recent track record delivering 30%+ measurable outcomes at the ${seniority} tier maps directly to your team's objectives. Would you be open to a brief 10-minute introduction next week?`
    : `Hi [Name]—saw the ${roleTitle} opening at ${companyName} focused on ${topMatched}. I've recently owned similar high-leverage work with verified 30%+ gains and love the problem space you're tackling. Worth a quick 5-minute chat this week to see if there's a fit?`;

  const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

  const pitches = {
    hiringManagerPitch: {
      title: hmTitle,
      targetWordCount: 75,
      actualWordCount: countWords(hmContent),
      content: hmContent,
      focus: isExecutive
        ? 'Strategic alignment, measurable outcomes, and executive clarity.'
        : 'High-agency builder hook targeting the core bottleneck in the JD.',
    },
    recruiterPitch: {
      title: 'Talent Acquisition / Recruiter',
      targetWordCount: 100,
      actualWordCount: countWords(recruiterContent),
      content: recruiterContent,
      focus: 'Fast requirement checklist, seniority signal, and clear scheduling CTA.',
    },
    linkedInInMail: {
      title: 'LinkedIn DM (3 Sentences)',
      sentencesCount: 3,
      content: inMailContent,
      focus: 'Mobile-scannable 3-sentence hook designed for high reply rates.',
    },
  };

  const interviewDrills = [
    {
      id: 'drill-1',
      weakClaim: `High-level ownership claims around ${topMatched} without detailing trade-offs.`,
      grillQuestion: `Walk me through the hardest trade-off you had to make on your biggest ${topMatched} project. What metric got worse before things got better, and how did you decide what to cut?`,
      whyInterviewerAsks: `Separates candidates who genuinely drove tough decisions from those who merely participated in a successful team.`,
      recommendedDefense: `Use a tight Situation → Constraint → Trade-off → Measurable Result arc. Name the exact option you rejected and the leading indicator you watched to validate the call.`,
    },
    {
      id: 'drill-2',
      weakClaim: `No explicit evidence of ${criticalMissing[0] || 'cross-functional scaling'} in your submitted draft.`,
      grillQuestion: `This ${roleTitle} role depends heavily on ${criticalMissing[0] || 'operating under tight constraints'}. If you joined Monday and inherited a broken process there, what would your first 30 days look like?`,
      whyInterviewerAsks: `Probes whether your missing keyword represents a shallow blind spot or a fast-ramping adjacent strength.`,
      recommendedDefense: `Be transparent about tool/label differences, anchor immediately in the underlying principles from ${matchedSkills[0] || 'your adjacent work'}, and lay out a concrete 30-day diagnostic plan.`,
    },
    {
      id: 'drill-3',
      weakClaim: `Unstated failure modes or post-launch risk mitigation in experience bullets.`,
      grillQuestion: `Tell me about a time an initiative you championed missed its target metric. How did you catch it early, communicate it upward, and course-correct?`,
      whyInterviewerAsks: `Calibrates ${seniority}-level maturity, accountability, and rigor under pressure.`,
      recommendedDefense: `Own the miss directly without blaming teammates, state the exact metric shortfall, explain the root cause you uncovered, and close with the systemic safeguard you installed.`,
    },
  ];

  const fastestWins = [
    criticalMissing[0]
      ? `Incorporate verified "${criticalMissing[0]}" experience into your top role or Core Skills to neutralize a likely ATS knockout.`
      : `Keep your top matched keywords (${matchedSkills.slice(0, 2).join(', ')}) prominent in your Professional Summary.`,
    fluffAudit.length > 0
      ? `Apply the ${fluffAudit.length} suggested Google XYZ bullet rewrites in the Fix Resume tab to push Quantified Impact above 75%.`
      : `Your bullets are well-quantified—sharpen role scope verbs to reinforce ${seniority} calibration.`,
    `Send the tailored ${hmTitle} note within 24 hours of applying to bypass cold-queue congestion.`,
  ];

  const verdict =
    screenerMode === 'Adversarial Hiring Bar'
      ? `Hiring Bar Audit (${track}): ${alignmentScore}% skill match for ${roleTitle} at ${companyName}. ${knockouts.length} knockout gaps and ${fluffAudit.length} weak bullets expose you to early screening cuts. Fix the flagged bullets before submitting.`
      : `Recruiter Screening (${track}): Solid ${alignmentScore}% foundation with ${matchedSkills.length} verified signals for ${roleTitle}. Closing ${knockouts.length} missing requirements and applying the XYZ bullet upgrades will move this application into top-quartile interview range.`;

  return {
    timestamp: Date.now(),
    companyName,
    roleTitle,
    careerTrack: track,
    targetSeniority: seniority,
    screenerMode,
    pitchTone,
    hardTechAlignmentScore: alignmentScore,
    seniorityCalibration: heuristics.seniorityStatus,
    seniorityRationale:
      heuristics.seniorityStatus === 'Calibrated'
        ? `Ownership scope aligns well with ${seniority} expectations in ${track}.`
        : heuristics.seniorityStatus === 'Under-leveled'
        ? `Bullets read tactically—elevate strategic scope and ownership metrics for ${seniority}.`
        : `Leadership and scale signals exceed a standard ${seniority} benchmark.`,
    quantifiedImpactScore: quantifiedScore,
    totalBullets,
    quantifiedBulletsCount: quantifiedCount,
    knockouts,
    defendableGaps,
    fluffAudit,
    pitches,
    interviewDrills,
    matchedSkills,
    missingSkills,
    fastestWins,
    executiveVerdict: verdict,
    isAiGenerated: false,
  };
}
