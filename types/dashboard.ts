export interface DashboardSummary {
  totalApplicants: number;
  byStatus: Record<string, number>;
  byTrack: Record<string, number>;
}