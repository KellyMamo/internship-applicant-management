export interface Applicant {
  id: string;
  fullName: string;
  email: string;
  country: string;
  track: string;
  status: string;
  applicationDate: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApplicantsResponse {
  data: Applicant[];
  meta: PaginationMeta;
}

export interface ApplicantQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  track?: string;
  country?: string;
  experienceLevel?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  delay?: number;
  simulateError?: boolean;
}

export interface ApplicantDetails extends Applicant {
  phoneNumber?: string;
  skills?: string[];
  experienceLevel?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedInUrl?: string;
  motivation?: string;
  notes?: string;
  updatedAt?: string;
}