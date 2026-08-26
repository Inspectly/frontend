import React, { RefObject } from "react";

export interface SectionRefs {
  heroRef: RefObject<HTMLDivElement>;
  featuresRef: RefObject<HTMLDivElement>;
  howItWorksRef: RefObject<HTMLDivElement>;
  teamRef: RefObject<HTMLDivElement>;
  plansRef: RefObject<HTMLDivElement>;
  faqsRef: RefObject<HTMLDivElement>;
  [key: string]: React.RefObject<HTMLElement>;
}

export interface HeaderProps {
  scrollToSection: (ref: RefObject<HTMLElement>) => void;
  refs: SectionRefs;
}

export type User_Type = {
  id: number;
  user_type: string;
  created_at: string;
  updated_at: string;
};

export type Vendor_Type = {
  id: number;
  vendor_type: string;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: number;
  user_type: string;
  firebase_id: string;
  created_at: string;
  updated_at: string;
};

export type User_Login = {
  id: number;
  user_id: number;
  email_login: boolean;
  email: string;
  phone_login: boolean;
  phone: string;
  gmail_login: boolean;
  gmail: string;
  created_at: string;
  updated_at: string;
};

export type User_Session = {
  id: number;
  user_id: number;
  login_method: string;
  login_time: string;
  authentication_code: string;
  logout_time: string;
};

export type Client = {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  created_at: string;
  updated_at: string;
};

export type Realtor = {
  id: number;
  realtor_user_id: number;
  realtor_firm_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  rating: string;
  review: string;
  created_at: string;
  updated_at: string;
};

export type Vendor = {
  id: number;
  vendor_user_id: number;
  vendor_type: Vendor_Type;
  vendor_types: string;
  code: string;
  license: string;
  verified: boolean;
  name: string;
  company_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  profile_image_url: string;
  rating: string;
  review: string;
  warranty?: string | null;
  created_at: string;
  updated_at: string;
};

export type Vendor_Review = {
  id: number;
  vendor_user_id: number;
  user_id: number;
  status?: string;
  rating: number;
  review: string;
  created_at: string;
  updated_at: string;
};

export type Client_Review = {
  id: number;
  client_user_id: number;
  user_id: number;
  status?: string;
  rating: number;
  review: string;
  created_at: string;
  updated_at: string;
};
export interface Listing {
  id: number;
  user_id: number;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export type ReviewStatus = "not_reviewed" | "in_review" | "completed";
export type ExtractionStatus = "NONE" | "IN_PROGRESS" | "FAILED" | "COMPLETED" | "PENDING";
export type ReportCardMode = "REVIEW" | "CONTINUE_REVIEW" | "VIEW" | "NONE" | "PENDING" | "FAILED" | "EXTRACTING";

export type ReportType = {
  id: number;
  user_id: number;
  listing_id: number;
  aws_link: string;
  name: string;
  created_at: string;
  updated_at: string;
  review_status: string;
};

export type Report = ReportType;

export type UpdateReportPutPayload = {
  id: number;
  user_id: number;
  listing_id: number;
  aws_link: string;
  name: string;
  review_status: string;
};


/**
 * Issue Status Flow:
 * 1. OPEN: Issue posted on platform, awaiting offers
 * 2. IN_PROGRESS: Client accepts offer, vendor begins work
 * 3. REVIEW: Vendor marks work as complete, awaiting client approval
 * 4. COMPLETED: Client approves and marks issue as done
 */
export type IssueStatus =
  | "Status.OPEN"
  | "Status.IN_PROGRESS"
  | "Status.REVIEW"
  | "Status.COMPLETED";

export const statusMapping: Record<IssueStatus, string> = {
  "Status.OPEN": "open",
  "Status.IN_PROGRESS": "in_progress",
  "Status.REVIEW": "review",
  "Status.COMPLETED": "completed",
};

export const statusOptions = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In-progress" },
  { value: "review", label: "Review" },
  { value: "completed", label: "Completed" },
];

export type IssueAddress = {
  issue_id: number;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
};

export type IssueType = {
  id: number;
  report_id: number;
  listing_id: number;
  type: string;
  summary: string;
  description: string;
  severity: string;
  status: IssueStatus | string;
  vendor_id: number | null;
  image_urls: string[];
  cost: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  review_status: string;
};

export type IssueOffer = {
  id: number;
  issue_id: number;
  vendor_id: number;
  price: number;
  status: IssueOfferStatus;
  comment_vendor: string;
  comment_client: string;
  created_at: string;
  updated_at: string;
};

export enum IssueAssessmentStatus {
  RECEIVED = "Assessment_Status.RECEIVED",
  ACCEPTED = "Assessment_Status.ACCEPTED",
  REJECTED = "Assessment_Status.REJECTED",
}

export const ISSUE_ASSESSMENT_STATUS_LABELS: Record<
  IssueAssessmentStatus,
  string
> = {
  [IssueAssessmentStatus.RECEIVED]: "Received",
  [IssueAssessmentStatus.ACCEPTED]: "Accepted",
  [IssueAssessmentStatus.REJECTED]: "Rejected",
};

export enum IssueOfferStatus {
  RECEIVED = "Bid_Status.RECEIVED",
  ACCEPTED = "Bid_Status.ACCEPTED",
  REJECTED = "Bid_Status.REJECTED",
  PENDING = "Bid_Status.PENDING",
}

export const ISSUE_OFFER_STATUS_LABELS: Record<IssueOfferStatus, string> = {
  [IssueOfferStatus.RECEIVED]: "Received",
  [IssueOfferStatus.ACCEPTED]: "Accepted",
  [IssueOfferStatus.REJECTED]: "Rejected",
  [IssueOfferStatus.PENDING]: "Update pending",
};

export enum OfferUpdateStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  WITHDRAWN = "withdrawn",
  EXPIRED = "expired",
}

export const OFFER_UPDATE_STATUS_LABELS: Record<OfferUpdateStatus, string> = {
  [OfferUpdateStatus.PENDING]: "Pending",
  [OfferUpdateStatus.ACCEPTED]: "Accepted",
  [OfferUpdateStatus.REJECTED]: "Rejected",
  [OfferUpdateStatus.WITHDRAWN]: "Withdrawn",
  [OfferUpdateStatus.EXPIRED]: "Expired",
};

export type IssueOfferUpdate = {
  id: number;
  offer_id: number;
  price: number;
  status: OfferUpdateStatus;
  reason: string;
  created_at: string;
  updated_at?: string;
};

export type IssueOfferUpdateWrite = {
  offer_id: number;
  price: number;
  reason: string;
  status?: OfferUpdateStatus | string;
};

export enum UserType {
  ADMIN = "admin",
  CLIENT = "client",
  REALTOR = "realtor",
  VENDOR = "vendor",
}

export type IssueAssessment = {
  id: string;
  issue_id: number;
  user_id: number;
  user_type: UserType;
  interaction_id: string; // e.g., '5_7_2'
  users_interaction_id: string; // e.g., '5_7_2'
  start_time: string; // ISO string
  end_time: string; // ISO string
  status: IssueAssessmentStatus;
  min_assessment_time: number | null;
  created_at: string;
  updated_at: string;
};

export interface CalendarReadyAssessment extends IssueAssessment {
  title: string;
  start: Date;
  end: Date;
  isNew?: boolean;
  isEdited?: boolean;
}

export interface Comment {
  id: number;
  issue_id: number;
  user_id: string;
  comment: string;
  created_at: string;
}

export interface Attachment {
  id: number;
  issue_id: number;
  name: string;
  type: string;
  url: string;
  user_id: string;
  created_at: string;
}

export type DisputeStatus = string;

export interface IssueDispute {
  id: number;
  issue_offer_id: number;
  status: DisputeStatus;
  status_message?: string | null;
  created_at: string;
  updated_at: string;
}

export interface IssueDisputeMessage {
  id: number;
  issue_dispute_id: number;
  message: string;
  user_type: string;
  created_at: string;
}

export interface IssueDisputeAttachment {
  id: number;
  issue_dispute_id: number;
  attachment_url: string;
  user_type: string;
  created_at: string;
}

export type DisputeDetailItem =
  | {
      type: "message";
      user_type: string;
      message: string;
      created_at: string;
    }
  | {
      type: "attachment";
      user_type: string;
      attachment_url: string;
      created_at: string;
    };

export interface DisputeDetails {
  status: DisputeStatus;
  status_message?: string | null;
  items: DisputeDetailItem[];
}

export interface EventSlot {
  id: string;
  title: string;
  start: Date;
  end: Date;
}
