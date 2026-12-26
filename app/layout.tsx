import type {Metadata,Viewport} from 'next';
import './globals.css';
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
export const metadata:Metadata={title:'Business Tools | Free instant utilities for businesses',description:'241 private, account-free utilities for business, developers, students, images, PDF, documents, scan, print, code and calculations. Process files directly in your browser.',manifest:base+'/manifest.webmanifest',icons:{icon:base+'/icon-192.png',apple:base+'/icon-192.png'},appleWebApp:{capable:true,statusBarStyle:'default',title:'Business Tools'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#f4f6fb',viewportFit:'cover'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
