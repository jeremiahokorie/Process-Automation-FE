/** Demand notices: bills to a payer for one or more liabilities. See `lib/demand-notices.ts`. */

export type NoticeStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "REJECTED"
  | "APPROVED"
  | "ISSUED"
  | "SERVED"
  | "PART_PAID"
  | "SETTLED"
  | "CANCELLED"
  | "SUPERSEDED";

/** CONSOLIDATED is a CDN: several MDAs or revenue items on one bill. */
export type NoticeType = "STANDARD" | "CONSOLIDATED";

export type EnforcementStage = "REMINDER" | "FINAL_NOTICE" | "ENFORCEMENT";

export type AdjustmentType = "WAIVER" | "CONCESSION" | "CANCELLATION";

export type DecisionStatus = "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";

export type ObjectionStatus = "PENDING" | "UPHELD" | "DISMISSED";

export type ServiceMethod =
  | "PERSONAL"
  | "SUBSTITUTED"
  | "AFFIXED"
  | "REGISTERED_POST"
  | "COURIER"
  | "EMAIL";

/** What the signed-in user may do next, as the API decides. Buttons come from these. */
export type NoticeAction =
  | "EDIT"
  | "SUBMIT"
  | "APPROVE"
  | "REJECT"
  | "ISSUE"
  | "RECORD_SERVICE"
  | "REVISE"
  | "REQUEST_WAIVER"
  | "REQUEST_CONCESSION"
  | "REQUEST_CANCELLATION"
  | "RECORD_OBJECTION"
  | "SEND_REMINDER"
  | "SEND_FINAL_NOTICE"
  | "AUTHORISE_ENFORCEMENT"
  | "PAY"
  | "OBJECT";

export interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/** A row of the notice lists, staff and payer. Dates are ISO strings, money in naira. */
export interface NoticeSummary {
  id: number;
  /** Null until issued. */
  noticeNumber: string | null;
  type: NoticeType;
  status: NoticeStatus;
  revisionNumber: number;
  payerName: string;
  payerEmail: string | null;
  mdaNames: string[];
  total: number;
  reduced: number;
  paid: number;
  balance: number;
  currency: string;
  createdAt: string | null;
  issuedAt: string | null;
  servedAt: string | null;
  dueDate: string | null;
  overdue: boolean;
  enforcementStage: EnforcementStage | null;
}

export interface NoticeRef {
  id: number;
  noticeNumber: string | null;
}

export interface NoticeLine {
  lineNo: number;
  mdaId: number;
  mdaName: string;
  revenueHeadId: number;
  revenueHeadCode: string;
  revenueHeadName: string;
  description: string | null;
  legalBasis: string;
  periodFrom: string;
  periodTo: string;
  principal: number;
  penalty: number;
  interest: number;
  total: number;
  waived: number;
  conceded: number;
  paid: number;
  balance: number;
}

export interface ServiceDetails {
  servedAt: string;
  method: ServiceMethod;
  servedTo: string;
  servedBy: string | null;
  /** Null for payers. */
  proof: string | null;
  recordedBy: string | null;
}

export interface Adjustment {
  id: number;
  noticeId: number;
  noticeNumber: string | null;
  payerName: string;
  type: AdjustmentType;
  status: DecisionStatus;
  amount: number | null;
  lineNo: number | null;
  reason: string;
  legalBasis: string | null;
  requestedBy: string | null;
  requestedAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
}

export interface Objection {
  id: number;
  noticeId: number;
  noticeNumber: string | null;
  payerName: string;
  status: ObjectionStatus;
  grounds: string;
  receivedOn: string;
  filedByPayer: boolean;
  recordedBy: string | null;
  recordedAt: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
}

export interface NoticePayment {
  /** CARRIED_FORWARD: paid on the notice this one revised. */
  source: "ONLINE" | "CARRIED_FORWARD";
  reference: string;
  amount: number;
  /** Paid beyond the balance: a refund is due. */
  excess: number;
  receivedAt: string;
}

/** One notice. For payers the internal fields are null. */
export interface DemandNotice {
  id: number;
  noticeNumber: string | null;
  type: NoticeType;
  status: NoticeStatus;
  payerId: number;
  payerName: string;
  payerAddress: string | null;
  payerEmail: string | null;
  payerPhone: string | null;
  payerAbsin: string | null;
  businessId: number | null;
  businessName: string | null;
  revisionNumber: number;
  revisionOf: NoticeRef | null;
  revisionReason: string | null;
  supersededBy: NoticeRef | null;
  lines: NoticeLine[];
  total: number;
  reduced: number;
  paid: number;
  balance: number;
  currency: string;
  notes: string | null;
  createdBy: string | null;
  createdAt: string | null;
  submittedAt: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  issuedBy: string | null;
  issuedAt: string | null;
  service: ServiceDetails | null;
  dueDate: string | null;
  objectionDeadline: string | null;
  enforceableFrom: string | null;
  overdue: boolean;
  enforcementStage: EnforcementStage | null;
  finalNoticeDeadline: string | null;
  closedAt: string | null;
  closedReason: string | null;
  documentSha256: string | null;
  adjustments: Adjustment[];
  objections: Objection[];
  payments: NoticePayment[];
  actions: NoticeAction[];
}

export interface HistoryEntry {
  action: string;
  fromStatus: NoticeStatus | null;
  toStatus: NoticeStatus | null;
  details: string | null;
  by: string;
  at: string;
}

export interface MdaTotals {
  mdaId: number;
  mdaName: string;
  notices: number;
  billed: number;
  reduced: number;
  paid: number;
  outstanding: number;
}

export interface NoticeDashboard {
  countsByStatus: Partial<Record<NoticeStatus, number>>;
  overdue: number;
  pendingApprovals: number;
  pendingAdjustments: number;
  pendingObjections: number;
  byMda: MdaTotals[];
}

export interface PayerOption {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  absin: string | null;
  address: string | null;
}

export interface RevenueItemOption {
  id: number;
  name: string;
  revenueHeadCode: string;
  mdaIds: number[];
}

export interface NoticeQuery {
  page: number;
  size: number;
  status?: NoticeStatus;
  type?: NoticeType;
  payerId?: number;
  mdaId?: number;
  overdue?: boolean;
  search?: string;
}

/** A liability as sent to the API; dates as YYYY-MM-DD. */
export interface NoticeLineRequest {
  mdaId: number;
  revenueHeadId: number;
  description?: string;
  legalBasis: string;
  periodFrom: string;
  periodTo: string;
  principal: number;
  penalty?: number;
  interest?: number;
}

export interface NoticeRequest {
  payerId: number;
  businessId?: number;
  type: NoticeType;
  payerAddress?: string;
  notes?: string;
  lines: NoticeLineRequest[];
}
