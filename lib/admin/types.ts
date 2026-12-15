export type Tone = string;

export interface TodayItem {
  key: string;
  tone: Tone;
  title: string;
  detail?: string;
  action?: string;
  tab?: string;
  url?: string;
  url_label?: string;
}

export interface TodayResponse {
  items?: TodayItem[];
  stats?: Record<string, number | string | undefined>;
  error?: string;
}

export interface AgentReport {
  name?: string;
  chip?: string;
  engine_running?: boolean;
  day?: {
    found?: number;
    written?: number;
    sent?: number;
    pending?: number;
  };
  log?: Array<{
    at?: string;
    who?: string;
    by?: string;
    action_type?: string;
    times?: number;
  }>;
}

export interface SetupStatus {
  percent?: number;
}

export interface OutboxItem {
  id: string;
  to_email?: string;
  subject?: string;
  body?: string;
  status?: string;
  step?: number | string;
  kind?: string;
  send_at?: string;
  sent_at?: string;
  updated_at?: string;
  error?: string;
  company?: string;
  first_name?: string;
  last_name?: string;
}

export interface OutboxResponse {
  pending?: OutboxItem[];
  pending_total?: number;
  approved?: OutboxItem[];
  sent?: OutboxItem[];
  failed?: OutboxItem[];
  paused?: string | false | null;
  footer?: string;
  compliance_notice?: string;
  error?: string;
}

export interface SendingMode {
  mode?: "approval" | "autopilot";
  provider?: string;
}
