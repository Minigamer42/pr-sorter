import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSorterArchived, setSorterArchived, sorterArchiveKey } from '../src/sorterIndex/sorterArchive';

const sorter = { slug: 'example', title: 'Example', description: '', localStoragePrefix: 'shared' };

function memoryStorage() {
    const entries = new Map<string, string>();
    return {
        entries,
        getItem: (key: string) => entries.get(key) ?? null,
        setItem: (key: string, value: string) => { entries.set(key, value); },
        removeItem: (key: string) => { entries.delete(key); },
    };
}

test('archiving and restoring preserve picks, scores, and unrelated sorter preferences', () => {
    const storage = memoryStorage();
    storage.setItem('shared:sort', 'saved picks');
    storage.setItem('shared:scores', 'saved scores');
    const other = { ...sorter, slug: 'other' };
    setSorterArchived(other, true, storage);
    const before = [...storage.entries];
    assert.equal(isSorterArchived(sorter, storage), false);
    setSorterArchived(sorter, true, storage);
    assert.equal(isSorterArchived(sorter, storage), true);
    assert.equal(isSorterArchived(other, storage), true);
    setSorterArchived(sorter, false, storage);
    assert.equal(isSorterArchived(sorter, storage), false);
    assert.deepEqual([...storage.entries], before);
});

test('archive identities isolate local and external sorters even with shared save prefixes', () => {
    const external = { ...sorter, sourceRouteSlug: 'collection', sourceSlug: sorter.slug };
    const otherSource = { ...external, sourceRouteSlug: 'other' };
    const otherLocal = { ...sorter, slug: 'other' };
    assert.equal(new Set([sorter, external, otherSource, otherLocal].map(sorterArchiveKey)).size, 4);
    assert.equal(sorterArchiveKey(external), sorterArchiveKey({ ...external, title: 'Renamed' }));
});

test('unavailable storage leaves sorters visible and reports write failures to the caller', () => {
    const storage = {
        getItem() { throw new Error('Storage blocked'); },
        setItem() { throw new Error('Storage blocked'); },
        removeItem() { throw new Error('Storage blocked'); },
    };
    assert.equal(isSorterArchived(sorter, storage), false);
    assert.throws(() => setSorterArchived(sorter, true, storage), /Storage blocked/);
    assert.throws(() => setSorterArchived(sorter, false, storage), /Storage blocked/);
});
