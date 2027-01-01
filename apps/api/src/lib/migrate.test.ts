import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import { runMigrations, type SignalSource } from './migrate.js';

const node = process.execPath;
const run = (script: string, signals?: SignalSource) =>
  runMigrations({
    command: node,
    args: ['-e', script],
    cwd: process.cwd(),
    stdio: 'ignore',
    ...(signals ? { signals } : {}),
  });

describe('runMigrations', () => {
  it('is ok when the command exits 0', async () => {
    expect(await run('process.exit(0)')).toBe('ok');
  });

  it('is failed when the command exits non-zero', async () => {
    expect(await run('process.exit(3)')).toBe('failed');
  });

  it('is failed when the command cannot be started', async () => {
    const result = await runMigrations({
      command: '/nonexistent/binary',
      args: [],
      cwd: process.cwd(),
      stdio: 'ignore',
    });
    expect(result).toBe('failed');
  });

  it('stops the child and is terminated when SIGTERM arrives during the migration', async () => {
    const signals = new EventEmitter();
    const pending = run('setInterval(() => {}, 1000)', signals as unknown as SignalSource);
    await new Promise((r) => setTimeout(r, 200));
    signals.emit('SIGTERM');
    expect(await pending).toBe('terminated');
    // The listeners are removed afterwards, so a later signal is the server's business.
    expect(signals.listenerCount('SIGTERM')).toBe(0);
    expect(signals.listenerCount('SIGINT')).toBe(0);
  });

  it('removes its signal listeners after a normal run', async () => {
    const signals = new EventEmitter();
    await run('process.exit(0)', signals as unknown as SignalSource);
    expect(signals.listenerCount('SIGTERM')).toBe(0);
  });
});
