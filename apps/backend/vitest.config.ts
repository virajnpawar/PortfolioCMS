import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // `isomorphic-dompurify` pulls in jsdom, whose CJS internals `require()` an
    // ESM-only dependency (`@exodus/bytes`). Node 21 can't `require()` ESM, so we
    // inline the jsdom chain to let vite handle the interop under the runner.
    server: {
      deps: {
        inline: [/isomorphic-dompurify/, /jsdom/, /html-encoding-sniffer/, /@exodus\/bytes/],
      },
    },
  },
});
