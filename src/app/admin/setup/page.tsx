import { AdminScaffold } from "@/components/admin/AdminScaffold";

export default function AdminSetupPage() {
  return (
    <AdminScaffold
      title="Super Admin Setup"
      route="/admin/setup"
      description="Scaffold for the one-time Super Admin setup flow."
    />
  );
}
