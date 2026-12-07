import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { fileRoutes } from "filesystem-routing/vite";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
    fmt: {
        printWidth: 120,
        tabWidth: 4,
        semi: false,
        bracketSameLine: false,
        sortImports: true,
        sortPackageJson: true,
        sortTailwindcss: {
            stylesheet: "src/app.css",
        },
        overrides: [
            {
                files: ["*.yml", "*.yaml"],
                options: {
                    tabWidth: 2,
                },
            },
            {
                files: ["*.md"],
                options: {
                    printWidth: 100,
                    tabWidth: 2,
                    proseWrap: "always",
                },
            },
        ],
        ignorePatterns: ["pnpm-lock.yaml"],
    },
    lint: {
        plugins: ["oxc", "typescript", "jsx-a11y"],
        settings: {
            solid: { version: 2 },
        },
        options: {
            typeAware: true,
            typeCheck: true,
        },
        categories: {
            correctness: "error",
            suspicious: "warn",
            perf: "off",
        },
        rules: {
            curly: ["error", "all"],
            "typescript/consistent-type-definitions": ["error", "type"],
            "typescript/consistent-type-imports": [
                "error",
                { fixStyle: "inline-type-imports", prefer: "type-imports" },
            ],
            "typescript/no-explicit-any": "error",
            "typescript/no-non-null-assertion": "error",
            "typescript/switch-exhaustiveness-check": "error",
            "jsx-a11y/alt-text": "error",
            "solid/jsx-no-duplicate-props": "error",
            "solid/jsx-no-undef": "error",
            "solid/no-unassigned-vars": "error",
            "solid/no-unknown-namespaces": "error",
            "solid/validate-jsx-nesting": "error",
            "solid/no-innerhtml": "error",
            "solid/jsx-no-script-url": "error",
            "solid/no-destructure": "error",
            "solid/prefer-for": "error",
            "solid/no-react-specific-props": "error",
            "solid/event-handlers": "error",
            "no-restricted-properties": [
                "error",
                {
                    property: "toLocaleString",
                    message:
                        "Pin the locale: use Intl.NumberFormat or Intl.DateTimeFormat with an explicit locale.",
                },
                {
                    property: "toLocaleDateString",
                    message: "Pin the locale: use Intl.DateTimeFormat with an explicit locale.",
                },
                {
                    property: "toLocaleTimeString",
                    message: "Pin the locale: use Intl.DateTimeFormat with an explicit locale.",
                },
                {
                    property: "localeCompare",
                    message: "Pin the locale: use Intl.Collator with an explicit locale.",
                },
            ],
        },
        jsPlugins: [
            {
                name: "solid",
                specifier: "eslint-plugin-solid",
            },
        ],
    },
    plugins: lazyPlugins(() => [fileRoutes(), solid(), tailwindcss()]),
    resolve: { tsconfigPaths: true },
});
