import { describe, it, expect } from 'vitest';
import { searchCatalog, olBook, hash, validate } from './App.jsx';
const catalog = [{ id: 'cse', short: 'CSE', subjects: [{ id: 'dsa', name: 'DSA', books: [{ title: 'Algorithms', author: 'Cormen', total: 3, available: 1 }] }] }];
describe('searchCatalog', () => {
  it('matches title and author, case-insensitive', () => {
    expect(searchCatalog(catalog, 'algo')).toHaveLength(1);
    expect(searchCatalog(catalog, 'CORMEN')).toHaveLength(1);
  });
  it('returns nothing for empty or unknown queries', () => {
    expect(searchCatalog(catalog, '  ')).toEqual([]);
    expect(searchCatalog(catalog, 'zzz')).toEqual([]);
  });
});
describe('olBook stock', () => {
  it('is deterministic and within bounds', () => {
    const w = { key: '/works/OL1W', title: 'T' };
    expect(olBook(w)).toEqual(olBook(w));
    const b = olBook(w);
    expect(b.total).toBeGreaterThanOrEqual(2); expect(b.base).toBeLessThanOrEqual(b.total);
    expect(hash('a')).toBe(hash('a'));
  });
});
describe('validate', () => {
  it('checks length and match', () => {
    expect(validate('AB', 'secret1')).toBeTruthy();
    expect(validate('ABC', '123')).toBeTruthy();
    expect(validate('ABC', 'secret1', 'other')).toBeTruthy();
    expect(validate('ABC', 'secret1', 'secret1')).toBe('');
  });
});
 