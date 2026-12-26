import type { Metadata } from 'next';
import { siteUrl } from '@/lib/project';
import ToolboxApp from '@/components/toolbox-app';

export const metadata: Metadata = { alternates: { canonical: siteUrl + '/' } };
export default function Page() { return <ToolboxApp />; }
