import { ClubPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("en", "club");

export default function Page() {
  return <ClubPage locale="en" />;
}
