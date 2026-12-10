import { LadiesPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("en", "ladies");

export default function Page() {
  return <LadiesPage locale="en" />;
}
