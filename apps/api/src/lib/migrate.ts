import { spawn } from 'node:child_process';

export type MigrateResult = 'ok' | 'failed' | 'terminated';

/** The part of `process` the runner needs; a plain EventEmitter works in tests. */
export interface SignalSource {
  on(signal: 'SIGTERM' | 'SIGINT', listener: () => void): unknown;
  off(signal: 'SIGTERM' | 'SIGINT', listener: () => void): unknown;
}

export interface MigrateOptions {
  command: string;
  args: string[];
  cwd: string;
  env?: NodeJS.ProcessEnv;
  signals?: SignalSource;
  stdio?: 'inherit' | 'ignore';
}

/**
 * Runs the migration command (`prisma migrate deploy`) as a child process and waits for it.
 * Resolves `ok` only when it exits 0. A SIGTERM or SIGINT received meanwhile stops the child and
 * resolves `terminated`, so the caller exits without ever starting the server.
 */
export function runMigrations(options: MigrateOptions): Promise<MigrateResult> {
  const signals = options.signals ?? process;
  return new Promise((resolve) => {
    const child = spawn(options.command, options.args, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      stdio: options.stdio ?? 'inherit',
    });
    let terminated = false;
    const onSignal = (): void => {
      terminated = true;
      child.kill('SIGTERM');
    };
    signals.on('SIGTERM', onSignal);
    signals.on('SIGINT', onSignal);
    const finish = (result: MigrateResult): void => {
      signals.off('SIGTERM', onSignal);
      signals.off('SIGINT', onSignal);
      resolve(result);
    };
    child.once('error', (err) => {
      console.error(`could not run the migration command: ${err.message}`);
      finish(terminated ? 'terminated' : 'failed');
    });
    child.once('exit', (code) => {
      if (terminated) finish('terminated');
      else finish(code === 0 ? 'ok' : 'failed');
    });
  });
}
