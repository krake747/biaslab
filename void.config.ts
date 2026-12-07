import { defineConfig } from "void/config";

export default defineConfig({
    inference: {
        appType: "spa",
        outputDir: "apps/web/dist",
    },
    cloudflare: {
        name: "biaslab",
    },
});
