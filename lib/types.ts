export interface DiagnosisResult {
  title: string;
  explanation: string;
  severity: "low" | "medium" | "high";
  tradeCategory: string;
  estimatedCost: string;
  timeToFix: string;
  diyDifficulty: "Easy" | "Moderate" | "Hard" | "Pro Only";
  diySteps: string[];
  warnings: string[];
  partsNeeded: string[];
}

export interface Vendor {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  specialty: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  acceptsOnlineRequests: boolean;
  distance: string;
  responseTime: string;
  verified: boolean;
  priceRange: "$" | "$$" | "$$$";
  yearsInBusiness: number;
  licenseInfo: string;
}

export interface ProposalRequest {
  vendorId: string;
  vendorEmail: string;
  vendorName: string;
  homeownerName: string;
  homeownerEmail: string;
  homeownerPhone: string;
  address: string;
  issueTitle: string;
  issueDescription: string;
  preferredSchedule: string;
  urgency: "routine" | "soon" | "urgent";
  budget: string;
  aiDiagnosis: string;
}
