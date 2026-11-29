import type { SorterIndexEntry } from './types';

// Archive preferences belong to this overview; sort and score storage is untouched.
export function sorterArchiveKey(sorter: SorterIndexEntry): string {
    const identity = sorter.sourceRouteSlug && sorter.sourceSlug
        ? ['external', sorter.sourceRouteSlug, sorter.sourceSlug]
        : ['local', sorter.slug];
    return `pr-sorter:index:archived:${JSON.stringify(identity)}`;
}

export function isSorterArchived(sorter: SorterIndexEntry, storage: Pick<Storage, 'getItem'> = localStorage): boolean {
    try {
        return storage.getItem(sorterArchiveKey(sorter)) === 'true';
    } catch {
        return false;
    }
}

export function setSorterArchived(
    sorter: SorterIndexEntry,
    archived: boolean,
    storage: Pick<Storage, 'setItem' | 'removeItem'> = localStorage,
): void {
    const key = sorterArchiveKey(sorter);
    if (archived) {
        storage.setItem(key, 'true');
    } else {
        storage.removeItem(key);
    }
}
