import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    identifiers: 'src/identifiers.ts',
    'request-context': 'src/request-context.ts',
    'api-contract': 'src/api-contract.ts',
    'error-codes': 'src/error-codes.ts',
    'circuit-breaker': 'src/circuit-breaker.ts',
    'service-registry': 'src/service-registry.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  outDir: 'dist',
  clean: true,
})
