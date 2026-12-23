import { defineConfig } from "vite";
export default defineConfig({base:"./",build:{target:"es2020",assetsInlineLimit:16000000,cssCodeSplit:false,modulePreload:false,chunkSizeWarningLimit:33000,rollupOptions:{output:{format:'iife',inlineDynamicImports:true}}}});
