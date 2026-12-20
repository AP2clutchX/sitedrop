import { AdminApp } from "@/components/AdminApp";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "SiteDrop admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
