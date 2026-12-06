import type { MatchResponse } from "./types";

export const DEMO_MATCH_RESPONSE: MatchResponse = {
  profileId: "demo_80c2fe30768fed9d",
  source: "manual",
  matchVersion: "1",
  warnings: [
    "Demo preview mode: backend API was offline, showing local sample founders.",
  ],
  appliedPreferences: {
    topK: 10,
    minScore: 0,
    useEmbedding: true,
    sectors: [],
    companyNames: [],
    excludeFounderIds: [],
  },
  factsUsed: {
    education: ["B.Tech CSE, JSS Academy Noida"],
    companies: ["Product & Engineering Intern"],
    skills: ["python", "fastapi", "developer tools", "payments", "b2b saas"],
    interests: ["fintech", "financial literacy", "developer tools"],
  },
  founders: [
    {
      founderId: "fnd_vikram",
      fullName: "Vikram Mehta",
      companyName: "Compilelane",
      domain: "compilelane.io",
      sector: "devtools",
      scores: { final: 0.72, fact: 0.65, embed: 0.84 },
      overlapCounts: { skill: 2, education: 0, company: 0, interest: 1 },
      evidence: [
        "Shared skill: python (founder: fnd_vikram)",
        "Shared skill: developer tools (founder: fnd_vikram)",
        "Company background: Razorpay engineering & devtools stack",
      ],
      rank: 1,
    },
    {
      founderId: "fnd_ananya",
      fullName: "Ananya Iyer",
      companyName: "RupeeStack",
      domain: "rupeestack.in",
      sector: "fintech",
      scores: { final: 0.64, fact: 0.58, embed: 0.76 },
      overlapCounts: { skill: 2, education: 0, company: 0, interest: 1 },
      evidence: [
        "Shared skill: fastapi (founder: fnd_ananya)",
        "Shared skill: payments (founder: fnd_ananya)",
        "Sector alignment: fintech infrastructure",
      ],
      rank: 2,
    },
    {
      founderId: "fnd_soham",
      fullName: "Soham Khare",
      companyName: "High Finance Residency",
      domain: "highfinanceresidency.com",
      sector: "edtech",
      scores: { final: 0.51, fact: 0.44, embed: 0.63 },
      overlapCounts: { skill: 1, education: 0, company: 0, interest: 1 },
      evidence: [
        "Shared skill: python (founder: fnd_soham)",
        "Shared interest: financial literacy (founder: fnd_soham)",
      ],
      rank: 3,
    },
    {
      founderId: "fnd_priya",
      fullName: "Priya Nair",
      companyName: "Dhaara Logistics",
      domain: "dhaaralogistics.com",
      sector: "logistics",
      scores: { final: 0.39, fact: 0.31, embed: 0.52 },
      overlapCounts: { skill: 0, education: 0, company: 0, interest: 1 },
      evidence: [
        "Shared interest: b2b saas (founder: fnd_priya)",
        "Domain focus: supply chain automation",
      ],
      rank: 4,
    },
  ],
  meta: {
    totalCandidates: 4,
    returned: 4,
    filteredOutByPreferences: 0,
  },
};
