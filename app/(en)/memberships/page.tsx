import { MembershipsPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("en", "memberships");

export default function Page() {
  return <MembershipsPage locale="en" />;
}
