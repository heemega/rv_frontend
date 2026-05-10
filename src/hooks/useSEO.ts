import { useEffect } from 'react';
import { updateMetaTags, generateStructuredData } from '../utils/seo';

interface SEOData {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  canonicalUrl?: string;
  structuredData?: {
    type: 'Organization' | 'SoftwareApplication' | 'Article';
    data: any;
  };
}

export const useSEO = (seoData: SEOData) => {
  useEffect(() => {
    updateMetaTags(seoData);
    
    if (seoData.structuredData) {
      generateStructuredData(seoData.structuredData.type, seoData.structuredData.data);
    }
  }, [seoData]);
};