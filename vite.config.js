import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/main.jsx'
            ],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    server: {
        host: '0.0.0.0',  // Allows network access
        port: 5173,        // Vite's default port
        hmr: {
            host: '192.168.18.89', // Replace with your actual local IP
            port: 5173,
        },
        // Optional: Disable strict port checking
        strictPort: false,
    },
    preview: {
        host: '0.0.0.0',
        port: 5173,
    },
});