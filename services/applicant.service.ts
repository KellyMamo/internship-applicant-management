import api from "@/lib/api";
import type {
      ApplicantDetails,
  ApplicantQueryParams,
  ApplicantsResponse,
} from "@/types/applicant";

export async function getApplicants(
  params: ApplicantQueryParams
): Promise<ApplicantsResponse> {
  const response = await api.get<ApplicantsResponse>("/applicants", {
    params,
  });

  return response.data;
}
export async function getApplicantById(
  id: string
): Promise<ApplicantDetails> {
  const response = await api.get<ApplicantDetails>(
    `/applicants/${id}`
  );

  return response.data;
}
export async function updateApplicantStatus(
  id: string,
  status: string
): Promise<ApplicantDetails> {
  const response = await api.patch<ApplicantDetails>(
    `/applicants/${id}/status`,
    {
      status,
    }
  );

  return response.data;
}
export async function updateApplicantNotes(
  id: string,
  notes: string
): Promise<ApplicantDetails> {
  const response = await api.patch<ApplicantDetails>(
    `/applicants/${id}/notes`,
    {
      notes,
    }
  );

  return response.data;
}