import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetail } from "@/components/projects/ProjectDetail";
import { getProject, pkr, projectPath, projects } from "@/lib/projects";

type P = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getProject((await params).id);
  if (!p) return {};
  return {
    title: `${p.name}, ${p.location}`,
    description: `${p.name} by ${p.developer}: from ${pkr(p.from)} with ${p.downPct}% down over ${p.years} ${p.years === 1 ? "year" : "years"}. ${p.noc}.`,
    alternates: { canonical: projectPath(p) },
  };
}

export default function Page({ params }: P) {
  return (
    <Suspense fallback={<div className="h-[60vh] animate-pulse bg-page" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: P) {
  const p = getProject((await params).id);
  if (!p) notFound();
  return <ProjectDetail p={p} />;
}
