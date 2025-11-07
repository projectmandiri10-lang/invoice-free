// Simple build script using Vite's JavaScript API
import { build } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import sourceIdentifierPlugin from 'vite-plugin-source-identifier';

async function buildApp() {
  try {
    console.log('Starting build process...');
    
    const config = defineConfig({
      plugins: [
        react(), 
        sourceIdentifierPlugin({
          enabled: true,
          attributePrefix: 'data-matrix',
          includeProps: true,
        })
      ],
      resolve: {
        alias: {
          "@": path.resolve(__dirname, "./src"),
        },
      },
      build: {
        outDir: 'dist',
        sourcemap: true,
      }
    });

    await build(config);
    console.log('Build completed successfully!');
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

buildApp();