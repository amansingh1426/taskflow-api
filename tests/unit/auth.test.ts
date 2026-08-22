import { describe, expect, it } from 'vitest';
import { comparePassword, hashPassword } from '../../src/utils/auth';

describe('authentication utilities', () => {
  it('hashes passwords and verifies the original password', async () => {
    const hash = await hashPassword('CorrectHorseBatteryStaple!');
    expect(hash).not.toBe('CorrectHorseBatteryStaple!');
    expect(await comparePassword('CorrectHorseBatteryStaple!', hash)).toBe(true);
    expect(await comparePassword('wrong-password', hash)).toBe(false);
  });
});
