import { LadiesPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("ar", "ladies");

export default function Page() {
  return <LadiesPage locale="ar" />;
}
