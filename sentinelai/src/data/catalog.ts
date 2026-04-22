export type PlanId = "free" | "pro" | "enterprise";

export const PLANS: Record<PlanId, { name: string; tagline: string; browserShield: string }> = {
  free: {
    name: "Starter",
    tagline: "Essential monitoring for individuals",
    browserShield: "Browser Shield (basic paste classification)",
  },
  pro: {
    name: "Professional",
    tagline: "Team-ready DLP signals",
    browserShield: "Browser Shield (full policy sync + batch events)",
  },
  enterprise: {
    name: "Enterprise",
    tagline: "Advanced controls and audit exports",
    browserShield: "Browser Shield (managed policies + SIEM hooks)",
  },
};

export const SERVICES = {
  browser_shield: {
    id: "browser_shield",
    displayName: "Browser Shield",
    description:
      "Client-side signals for risky paste and navigation patterns. Raw secrets never leave the device.",
  },
  data_loss_prevention: {
    id: "data_loss_prevention",
    displayName: "Data Loss Prevention",
    description: "Classifications and policy enforcement coordinated with Browser Shield.",
  },
} as const;
