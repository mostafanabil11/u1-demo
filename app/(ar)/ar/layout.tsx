import { RootShell, rootMetadata } from "@/components/root-shell";

export const metadata = rootMetadata("ar");

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="ar">{children}</RootShell>;
}
