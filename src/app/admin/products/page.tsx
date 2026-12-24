import { AdminScaffold } from "@/components/admin/AdminScaffold";

export default function AdminProductsPage() {
  return (
    <AdminScaffold
      title="Products"
      route="/admin/products"
      description="Scaffold for paginated Admin Products management."
    />
  );
}
