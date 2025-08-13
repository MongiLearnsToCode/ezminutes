// src/lib/metaTags.ts
export interface MetaTags {
  title: string;
  description: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

/**
 * Generates meta tags for a page
 * @param meta - Meta tag configuration
 * @returns Object with meta tag properties
 */
export function generateMetaTags(meta: MetaTags): any {
  const {
    title,
    description,
    keywords,
    ogTitle,
    ogDescription,
    ogImage,
    ogUrl,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage
  } = meta;

  return {
    title,
    description,
    keywords: keywords?.join(', '),
    openGraph: {
      title: ogTitle || title,
      description: ogDescription || description,
      images: ogImage ? [{ url: ogImage }] : undefined,
      url: ogUrl,
      type: 'website'
    },
    twitter: {
      card: twitterCard || 'summary_large_image',
      title: twitterTitle || title,
      description: twitterDescription || description,
      images: twitterImage ? [twitterImage] : undefined
    }
  };
}

/**
 * Default meta tags for the application
 */
export const defaultMetaTags: MetaTags = {
  title: 'EasyMinutes - Transform Meeting Notes into Professional Minutes',
  description: 'Generate structured, professional meeting minutes from chaotic notes in under 10 seconds using AI. No signup required.',
  keywords: ['meeting minutes', 'AI transcription', 'meeting notes', 'productivity', 'collaboration'],
  ogTitle: 'EasyMinutes - AI-Powered Meeting Minutes Generator',
  ogDescription: 'Transform your chaotic meeting notes into structured, professional minutes in under 10 seconds. Free to use, no signup required.',
  twitterCard: 'summary_large_image',
  twitterTitle: 'EasyMinutes - AI-Powered Meeting Minutes Generator',
  twitterDescription: 'Generate professional meeting minutes from chaotic notes in under 10 seconds using AI. Free to use, no signup required.'
};