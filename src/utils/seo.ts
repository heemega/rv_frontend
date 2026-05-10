// SEO utility functions
export const updateMetaTags = (data: {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
}) => {
  // Title
  if (data.title) {
    document.title = data.title;
    updateMetaTag('og:title', data.ogTitle || data.title);
    updateMetaTag('twitter:title', data.ogTitle || data.title);
  }

  // Description
  if (data.description) {
    updateMetaTag('description', data.description);
    updateMetaTag('og:description', data.ogDescription || data.description);
    updateMetaTag('twitter:description', data.ogDescription || data.description);
  }

  // Keywords
  if (data.keywords) {
    updateMetaTag('keywords', data.keywords);
  }

  // Open Graph Image
  if (data.ogImage) {
    updateMetaTag('og:image', data.ogImage);
    updateMetaTag('twitter:image', data.ogImage);
  }

  // Canonical URL
  if (data.canonicalUrl) {
    updateLinkTag('canonical', data.canonicalUrl);
  }
};

const updateMetaTag = (name: string, content: string) => {
  let element = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`) as HTMLMetaElement;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(name.startsWith('og:') || name.startsWith('twitter:') ? 'property' : 'name', name);
    document.head.appendChild(element);
  }
  element.content = content;
};

const updateLinkTag = (rel: string, href: string) => {
  let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
  if (!element) {
    element = document.createElement('link');
    element.rel = rel;
    document.head.appendChild(element);
  }
  element.href = href;
};

// Structured data for different page types
export const generateStructuredData = (type: 'Organization' | 'SoftwareApplication' | 'Article', data: any) => {
  const schemas = {
    Organization: {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "LeadRep AI",
      "url": "https://leadrep.ai",
      "logo": "https://leadrep.ai/leadRep-logo.png",
      "description": "AI-powered customer relationship automation platform",
      "sameAs": data.socialLinks || []
    },
    SoftwareApplication: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "LeadRep AI",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": data.price || "0",
        "priceCurrency": "USD"
      }
    },
    Article: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": data.title,
      "description": data.description,
      "author": {
        "@type": "Organization",
        "name": "LeadRep AI"
      }
    }
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schemas[type]);
  document.head.appendChild(script);
};