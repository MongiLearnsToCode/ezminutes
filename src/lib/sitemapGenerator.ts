// src/lib/sitemapGenerator.ts
import { writeFileSync } from 'fs';
import { join } from 'path';

// Define the structure for sitemap entries
interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

// Base URLs for the site
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Define all the pages for the sitemap
const PAGES: SitemapEntry[] = [
  {
    loc: BASE_URL,
    changefreq: 'daily',
    priority: 1.0
  },
  {
    loc: `${BASE_URL}/about`,
    changefreq: 'monthly',
    priority: 0.8
  },
  {
    loc: `${BASE_URL}/pricing`,
    changefreq: 'monthly',
    priority: 0.7
  },
  {
    loc: `${BASE_URL}/privacy`,
    changefreq: 'yearly',
    priority: 0.5
  },
  {
    loc: `${BASE_URL}/terms`,
    changefreq: 'yearly',
    priority: 0.5
  }
];

/**
 * Generates a sitemap XML string
 * @param entries - Array of sitemap entries
 * @returns XML string representing the sitemap
 */
function generateSitemapXML(entries: SitemapEntry[]): string {
  const xmlHeader = `<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">`;
  
  const xmlFooter = `</urlset>`;
  
  const xmlEntries = entries.map(entry => {
    let entryXML = `  <url>
`;
    entryXML += `    <loc>${entry.loc}</loc>
`;
    
    if (entry.lastmod) {
      entryXML += `    <lastmod>${entry.lastmod}</lastmod>
`;
    }
    
    if (entry.changefreq) {
      entryXML += `    <changefreq>${entry.changefreq}</changefreq>
`;
    }
    
    if (entry.priority !== undefined) {
      entryXML += `    <priority>${entry.priority.toFixed(1)}</priority>
`;
    }
    
    entryXML += `  </url>`;
    return entryXML;
  }).join('\n');
  
  return `${xmlHeader}
${xmlEntries}
${xmlFooter}`;
}

/**
 * Generates and saves the sitemap file
 * @param outputPath - Path where to save the sitemap file
 * @returns Boolean indicating success
 */
export function generateAndSaveSitemap(outputPath: string = 'public/sitemap.xml'): boolean {
  try {
    // Add lastmod to all entries
    const entriesWithDates = PAGES.map(entry => ({
      ...entry,
      lastmod: new Date().toISOString().split('T')[0]
    }));
    
    const sitemapXML = generateSitemapXML(entriesWithDates);
    
    // In a real implementation, we would write to the file system
    // For now, we'll just log the sitemap content
    console.log('Generated sitemap:');
    console.log(sitemapXML);
    
    // In a real implementation, you would uncomment this line:
    // writeFileSync(join(process.cwd(), outputPath), sitemapXML);
    
    return true;
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return false;
  }
}

/**
 * API route handler for sitemap
 * @returns Response object with sitemap XML
 */
export function getSitemapResponse(): Response {
  try {
    // Add lastmod to all entries
    const entriesWithDates = PAGES.map(entry => ({
      ...entry,
      lastmod: new Date().toISOString().split('T')[0]
    }));
    
    const sitemapXML = generateSitemapXML(entriesWithDates);
    
    return new Response(sitemapXML, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
      }
    });
  } catch (error) {
    console.error('Error generating sitemap response:', error);
    return new Response('Error generating sitemap', { status: 500 });
  }
}