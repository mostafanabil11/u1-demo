import { PersonalTrainingPage } from "@/components/pages";
import { pageMetadata } from "@/components/root-shell";

export const metadata = pageMetadata("en", "personal-training");

export default function Page() {
  return <PersonalTrainingPage locale="en" />;
}
