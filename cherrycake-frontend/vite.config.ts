import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "locales-cis-asia",
              test: /src[\\/]i18n[\\/]locales[\\/](en|ru|uz|kk|zh|tr)\.ts$/,
            },
            {
              name: "locales-caucasus-east",
              test: /src[\\/]i18n[\\/]locales[\\/](ka|hy|az|uk|ro)\.ts$/,
            },
            {
              name: "locales-nordic-baltic",
              test: /src[\\/]i18n[\\/]locales[\\/](et|lv|lt|fi|sv)\.ts$/,
            },
            {
              name: "vendor-three-core",
              test: /node_modules[\\/]three[\\/]build[\\/]three\.core\.js$/,
              includeDependenciesRecursively: false,
            },
            {
              name: "vendor-three-webgl",
              test: /node_modules[\\/]three[\\/]build[\\/]three\.module\.js$/,
              includeDependenciesRecursively: false,
            },
            {
              name: "vendor-charts",
              test: /node_modules[\\/](chart\.js|react-chartjs-2)[\\/]/,
            },
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|@reduxjs|react-redux)[\\/]/,
            },
          ],
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
      "/v3/api-docs": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
      "/swagger-ui": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
      "/swagger-ui.html": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
    },
  },
});
