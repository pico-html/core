import { describe, expect, test } from 'vitest';
import { uid } from './uid.private.ts';

describe('uid', () => {
  test('Returns a UUID-formatted string', () => {
    expect(uid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  test('Returns a different value on each call', () => {
    expect(uid()).not.toBe(uid());
  });
});
