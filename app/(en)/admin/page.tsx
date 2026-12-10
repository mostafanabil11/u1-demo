import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { ADMIN_DICTS } from "@/lib/admin-i18n";

// The admin dashboard. Kept out of search engines.
export const metadata: Metadata = { title: ADMIN_DICTS.en.meta, robots: { index: false, follow: false } };

export default function Page() {
  return <AdminApp locale="en" />;
}
