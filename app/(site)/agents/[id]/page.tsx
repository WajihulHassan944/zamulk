import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AgencyProfile, AgentProfile } from "@/components/agents/AgentProfile";
import { agencyPath, agentPath, areaLabel, getAgency, getAgent, profileSlugs } from "@/lib/agents";

type P = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return profileSlugs.map((id) => ({ id }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const b = getAgent(id);
  if (b)
    return {
      title: `${b.name}, property agent in ${areaLabel(b.areas[0])}`,
      description: `${b.name} of ${b.agency} covers ${b.areas.map(areaLabel).join(", ")}. Replies in about ${b.replyMins} minutes. ${b.verified ? "Verified by Zamulk. See homes sold this year." : "Not verified by Zamulk yet."}`,
      alternates: { canonical: agentPath(b) },
    };
  const a = getAgency(id);
  if (a)
    return {
      title: `${a.name}, property agency`,
      description: `${a.name} covers ${a.areas.map(areaLabel).join(", ")} with ${a.listings} listings and ${a.team} ${a.team === 1 ? "agent" : "agents"}. Replies in about ${a.replyMins} minutes.`,
      alternates: { canonical: agencyPath(a) },
    };
  return {};
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[60vh] animate-pulse bg-page" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const { id } = await params;
  const b = getAgent(id);
  if (b) return <AgentProfile b={b} />;
  const a = getAgency(id);
  if (a) return <AgencyProfile a={a} />;
  notFound();
}
