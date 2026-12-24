import { AdminScaffold } from "@/components/admin/AdminScaffold";

export default function AdminUsersPage() {
  return (
    <AdminScaffold
      title="Admin Users"
      route="/admin/users"
      description="Scaffold for paginated Admin Users management."
    />
  );
}
