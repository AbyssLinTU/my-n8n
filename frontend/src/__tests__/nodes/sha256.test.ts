import { sha256Hex } from '../../canvas/utils/sha256';

describe('sha256Hex', () => {
  it('matches the empty-string digest', () => {
    expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  });

  it('matches the "abc" digest', () => {
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('matches a multi-block input digest', () => {
    expect(sha256Hex('a'.repeat(1000))).toBe('41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3');
  });

  it('hashes UTF-8 bytes', () => {
    expect(sha256Hex('привіт')).toMatch(/^[0-9a-f]{64}$/);
  });
});
