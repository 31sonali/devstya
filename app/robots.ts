import { config } from "../lib/config";
export default function robots() { return { rules: {userAgent:"*",allow:"/",disallow:["/admin","/api/"]}, sitemap: config.url ? new URL("/sitemap.xml",config.url).href : undefined }; }
