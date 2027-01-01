import { config } from "../lib/config";
import { routes } from "../lib/content";
export default function sitemap() { return config.url ? ["",...Object.keys(routes)].map(slug => ({url:new URL("/"+slug,config.url).href})) : []; }
