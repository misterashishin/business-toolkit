import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ToolboxApp from '@/components/toolbox-app';
import { tools } from '@/lib/tools';
import { canonicalToolUrl } from '@/lib/project';

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return tools.map(({ id }) => ({ id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const tool = tools.find(t => t.id === id);
  if (!tool) notFound();
  const title = tool.name + ' — Free online tool';
  const description = tool.description + ' Free, on-device processing with no sign-up or file uploads.';
  const url = canonicalToolUrl(id);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'website', siteName: 'Business Toolkit', title, description, url, images: ['/icon-512.png'] },
    twitter: { card: 'summary', title, description, images: ['/icon-512.png'] },
  };
}
export default async function ToolPage({ params }: Props) {
  const { id } = await params;
  if (!tools.some(t => t.id === id)) notFound();
  return <ToolboxApp initialToolId={id} />;
}
