import type { Metadata, Viewport } from 'next';
import { basePath, siteUrl } from '@/lib/project';
import { tools } from '@/lib/tools';
import './globals.css';

const title = 'Business Toolkit — Free, private online tools';
const description = `${tools.length} free browser-based tools for business owners, developers and students. Convert images and PDFs, create documents, scan, print, calculate and more. No sign-up or file uploads.`;
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: '%s | Business Toolkit' },
  description,
  applicationName: 'Business Toolkit',
  manifest: basePath + '/manifest.webmanifest',
  icons: { icon: basePath + '/icon-192.png', apple: basePath + '/icon-192.png' },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Business Toolkit' },
  openGraph: { type: 'website', siteName: 'Business Toolkit', title, description, url: siteUrl, images: [{ url: '/icon-512.png', width: 512, height: 512, alt: 'Business Toolkit' }] },
  twitter: { card: 'summary', title, description, images: ['/icon-512.png'] },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f4f6fb', viewportFit: 'cover' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
