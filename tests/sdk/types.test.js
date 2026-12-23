import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { SdkToolTypes } from '../setup/sdk-tool-types.js';
import { SdkTypesProject } from '../setup/sdk-types-project.js';

let project;

beforeAll(() => {
  project = SdkTypesProject.create();
});

afterAll(() => {
  project.remove();
});

describe('the SDK types', () => {
  test('a user project passes a strict type check', () => {
    const result = SdkTypesProject.check(project);

    expect(result.output).toBe('');
    expect(result.code).toBe(0);
  });
});

describe('the SDK tool', () => {
  test('passes a strict type check', () => {
    const result = SdkToolTypes.check();

    expect(result.output).toBe('');
    expect(result.code).toBe(0);
  });
});
