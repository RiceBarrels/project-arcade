import { BodyHeader, BodyHeaderTitle } from "@/components/body-header";

// Narrow centred column used by every auth page.
export function AuthShell({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <BodyHeader>
        <BodyHeaderTitle>{title}</BodyHeaderTitle>
        {intro && <div className="font-medium">{intro}</div>}
      </BodyHeader>
      {children}
    </div>
  );
}
