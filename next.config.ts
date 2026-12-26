import type { NextConfig } from 'next';
const basePath=process.env.NEXT_PUBLIC_BASE_PATH||'';
if(basePath&&(!/^\/[a-zA-Z0-9._/-]+$/.test(basePath)||basePath.endsWith('/')||basePath.split('/').includes('..')))throw new Error('NEXT_PUBLIC_BASE_PATH must be a site subpath without a trailing slash.');
const config: NextConfig = {output:'export',basePath,images:{unoptimized:true},trailingSlash:true,reactStrictMode:true,poweredByHeader:false};
export default config;
