import { VisitPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("en", "visit");

export default function Page() {
  return <VisitPage locale="en" />;
}
