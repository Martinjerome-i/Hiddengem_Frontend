import Link from "next/link";

interface AdminScaffoldProps {
  title: string;
  route: string;
  description: string;
}

export function AdminScaffold({ title, route, description }: AdminScaffoldProps) {
  return (
    <section className="admin-scaffold">
      <p className="admin-scaffold-badge">Phase 2B Route Scaffold</p>
      <h1>{title}</h1>
      <p className="admin-scaffold-route">
        Route: <code>{route}</code>
      </p>
      <p>{description}</p>
      <nav aria-label="Admin scaffold navigation" className="admin-scaffold-nav">
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/login">Login</Link>
        <Link href="/admin/setup">Setup</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/categories">Categories</Link>
        <Link href="/admin/subcategories">Subcategories</Link>
        <Link href="/admin/customers">Customers</Link>
        <Link href="/admin/users">Users</Link>
        <Link href="/admin/audit-logs">Audit Logs</Link>
        <Link href="/admin/settings/business">Business Settings</Link>
        <Link href="/admin/settings/delivery">Delivery Settings</Link>
      </nav>
    </section>
  );
}
