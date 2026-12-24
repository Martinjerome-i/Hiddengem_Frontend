import { AdminScaffold } from "@/components/admin/AdminScaffold";

export default function AdminOrdersPage() {
  return (
    <AdminScaffold
      title="Orders"
      route="/admin/orders"
      description="Scaffold for paginated Admin Orders management."
    />
  );
}
