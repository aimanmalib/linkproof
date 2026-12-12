import { PolicyPage, policyMetadata } from "@/components/launch/policy-page";

// Open before site.publicAt (lib/launch.ts ALWAYS_OPEN): the app listing links here.
export const generateMetadata = () => policyMetadata("privacy");

export default function Page() {
  return <PolicyPage kind="privacy" />;
}
