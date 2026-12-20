import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

import { loadTypeScriptModule } from '../support/typescript-module-loader.mjs';

const load = (file) => loadTypeScriptModule(new URL(file, import.meta.url));
class PaymentAttempt {}
const warnings = [];
class Logger {
  error() {}
  warn(msg) {
    warnings.push(msg);
  }
}
globalThis.__workerDependencies = {
  ...(await load('../../src/modules/payment/constants/payment.constant.ts')),
  In: (values) => values,
  LessThanOrEqual: (value) => value,
  PaymentAttempt,
  Logger,
};
const source = (
  await readFile(
    new URL('../../src/modules/payment/payment.worker.ts', import.meta.url),
    'utf8',
  )
)
  .replace(/^import[\s\S]*?from ['"][^'"]+['"];\s*/gm, '')
  .replace(/@Injectable\(\)/g, '')
  .replace(/@Interval\([^)]+\)/g, '');
const { PaymentWorker } = await import(
  `data:text/javascript;base64,${Buffer.from(`const { ${Object.keys(globalThis.__workerDependencies).join(', ')} } = globalThis.__workerDependencies;\n${stripTypeScriptTypes(source, { mode: 'transform' })}\n//# sourceURL=payment-worker-under-test.js`).toString('base64')}`
);

test('reconciliation worker queries due payment attempts and logs individual failures without aborting batch', async () => {
  warnings.length = 0;
  const queried = [];
  const db = {
    query: async () => [{ now: new Date('2026-12-11T10:00:00.000Z') }],
    getRepository: () => ({
      find: async () => [{ id: 'attempt-1' }, { id: 'attempt-2' }],
    }),
  };
  const paymentService = {
    queryAttempt: async (id) => {
      queried.push(id);
      if (id === 'attempt-1') throw new Error('Network timeout');
    },
  };
  const worker = new PaymentWorker(db, paymentService);
  await worker.run();
  assert.deepEqual(queried, ['attempt-1', 'attempt-2']);
  assert.equal(warnings.length, 1);
});
