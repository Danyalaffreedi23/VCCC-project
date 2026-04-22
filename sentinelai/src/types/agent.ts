/**
 * Keep in sync with server/agentRoutes.mjs validation (event types, field shapes).
 */
export type AgentEventType = "paste" | "copy" | "navigation" | "heartbeat";

export interface AgentEventItem {
  type: AgentEventType;
  classification: string;
  urlHost?: string;
  planId?: string;
  metadata?: Record<string, unknown>;
}

export interface AgentEventsRequest {
  batchId: string;
  items: AgentEventItem[];
}

export interface AgentPolicyResponse {
  version: string;
  planId: string;
  rules: Array<{
    id: string;
    action: string;
    description?: string;
    patterns?: string[];
  }>;
  signature: string;
}
