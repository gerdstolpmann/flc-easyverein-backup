import { defineConfig } from 'vite';

// Kein Browser-Bundle, sondern ein Node-Skript: daher der SSR-Modus.
export default defineConfig({
    build: {
        ssr: 'src/get-invoices.ts',
        target: 'node22',
        outDir: 'dist',
    },
    ssr: {
        // Abhängigkeiten einbetten, damit dist/get-invoices.js ohne
        // node_modules lauffähig ist.
        noExternal: true,
    },
});
