import { PersonalTrainingPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("ar", "personal-training");

export default function Page() {
  return <PersonalTrainingPage locale="ar" />;
}
