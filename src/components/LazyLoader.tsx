import React, { Suspense } from 'react';

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

// HOC for lazy loading
export const withLazyLoading = (Component: React.ComponentType) => {
  return (props: any) => (
    <Suspense fallback={<PageLoader />}>
      <Component {...props} />
    </Suspense>
  );
};

// Preload critical resources
export const preloadCriticalResources = () => {
  // Preload fonts
  const fontLink = document.createElement('link');
  fontLink.rel = 'preload';
  fontLink.href = '/src/assets/fonts/Archivo-Regular.ttf';
  fontLink.as = 'font';
  fontLink.type = 'font/ttf';
  fontLink.crossOrigin = 'anonymous';
  document.head.appendChild(fontLink);

  // Preload critical images
  const logoLink = document.createElement('link');
  logoLink.rel = 'preload';
  logoLink.href = '/leadRep-logo.png';
  logoLink.as = 'image';
  document.head.appendChild(logoLink);
};