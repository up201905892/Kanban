import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

interface EnvVar {
  key: string;
  value?: string;
  sync?: boolean;
  generateValue?: boolean;
  fromDatabase?: { name: string; property: string };
}
interface Blueprint {
  services: {
    type: string;
    name: string;
    runtime: string;
    dockerfilePath: string;
    plan: string;
    branch: string;
    numInstances: number;
    healthCheckPath: string;
    autoDeployTrigger: string;
    envVars: EnvVar[];
  }[];
  databases: { name: string; plan: string; postgresMajorVersion: string }[];
}

const file = fileURLToPath(new URL('../render.yaml', import.meta.url));
const text = readFileSync(file, 'utf8');
const blueprint = parse(text) as Blueprint;

describe('render.yaml (Render Blueprint)', () => {
  it('declares the web service `kanban` on the free Docker runtime', () => {
    expect(blueprint.services).toHaveLength(1);
    const service = blueprint.services[0];
    expect(service).toMatchObject({
      type: 'web',
      name: 'kanban',
      runtime: 'docker',
      dockerfilePath: './Dockerfile',
      plan: 'free',
      branch: 'develop',
      healthCheckPath: '/health/ready',
    });
  });

  it('runs at most one instance and deploys only after CI checks pass', () => {
    const service = blueprint.services[0];
    expect(service?.numInstances).toBeLessThanOrEqual(1);
    expect(service?.autoDeployTrigger).toBe('checksPass');
  });

  it('declares the free PostgreSQL 17 database `kanban-db`', () => {
    expect(blueprint.databases).toEqual([
      { name: 'kanban-db', plan: 'free', postgresMajorVersion: '17' },
    ]);
  });

  it('takes DATABASE_URL from kanban-db and generates SESSION_SECRET', () => {
    const vars = new Map(blueprint.services[0]?.envVars.map((v) => [v.key, v]));
    expect(vars.get('DATABASE_URL')?.fromDatabase).toEqual({
      name: 'kanban-db',
      property: 'connectionString',
    });
    expect(vars.get('DATABASE_URL')?.value).toBeUndefined();
    expect(vars.get('SESSION_SECRET')?.generateValue).toBe(true);
    expect(vars.get('SESSION_SECRET')?.value).toBeUndefined();
  });

  it('lists WEB_ORIGIN (filled by hand) and TRUST_PROXY (a hop count)', () => {
    const vars = new Map(blueprint.services[0]?.envVars.map((v) => [v.key, v]));
    expect(vars.get('WEB_ORIGIN')).toEqual({ key: 'WEB_ORIGIN', sync: false });
    expect(vars.get('TRUST_PROXY')?.value).toMatch(/^\d+$/);
  });

  it('holds no literal secret: only TRUST_PROXY has a value', () => {
    const withValue = blueprint.services[0]?.envVars.filter((v) => v.value !== undefined);
    expect(withValue?.map((v) => v.key)).toEqual(['TRUST_PROXY']);
    expect(text).not.toMatch(/postgres(ql)?:\/\//);
  });
});
