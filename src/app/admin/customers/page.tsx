import { AdminScaffold } from "@/components/admin/AdminScaffold";

export default function AdminCustomersPage() {
  return (
    <AdminScaffold
      title="Customers"
      route="/admin/customers"
      description="Scaffold for paginated Admin Customers management."
    />
  );
}
