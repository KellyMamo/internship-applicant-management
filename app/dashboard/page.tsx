import ApplicantTable from "@/components/applicants/ApplicantTable";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardStats from "@/components/dashboard/DashboardStats";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-slate-950 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <DashboardHeader />
          <DashboardStats />
          <ApplicantTable />
        </div>
      </main>
    </ProtectedRoute>
  );
}