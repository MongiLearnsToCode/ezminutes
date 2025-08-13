// src/app/sitemap.xml/route.ts
import { getSitemapResponse } from "@/lib/sitemapGenerator";

export async function GET() {
  return getSitemapResponse();
}