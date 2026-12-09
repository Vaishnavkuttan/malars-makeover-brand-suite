import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function studioPreloadHeroAssets(): Plugin {
  return {
    name: 'studio-preload-hero-assets',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return;
        const assetKeys = Object.keys(ctx.bundle);
        const heroPhoto = assetKeys.find((k) => /^assets\/bridal-portrait-hero-[^/]+\.jpe?g$/i.test(k));
        const heroLogo = assetKeys.find((k) => /^assets\/malars-primary-dark-[^/]+\.svg$/i.test(k));

        const tags: HtmlTagDescriptor[] = [];
        if (heroPhoto) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: `./${heroPhoto}`,
              fetchpriority: 'high',
            },
            injectTo: 'head',
          });
        }
        if (heroLogo) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: `./${heroLogo}`,
              type: 'image/svg+xml',
            },
            injectTo: 'head',
          });
        }
        return tags;
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), studioPreloadHeroAssets()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (
            norm.includes('/node_modules/react/') ||
            norm.includes('/node_modules/react-dom/') ||
            norm.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (norm.includes('/node_modules/motion/') || norm.includes('/node_modules/framer-motion/')) {
            return 'vendor-motion';
          }
          if (norm.includes('/node_modules/gsap/')) {
            return 'vendor-gsap';
          }
          if (norm.includes('/node_modules/lucide-react/') || norm.includes('/node_modules/@hugeicons/')) {
            return 'vendor-icons';
          }
          return undefined;
        },
      },
    },
  },
});
