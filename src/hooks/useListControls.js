import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useDebounce from './useDebounce.js';

/**
 * Shared state for listing pages: search text, filters and "load more".
 * Filters live in the URL (?q=asiimov&rarity=Covert) so a filtered
 * view can be bookmarked, shared, and survives the back button.
 *
 * @param {string[]} filterKeys - URL keys used as filters, e.g. ['category', 'rarity']
 * @param {number} pageSize - how many items "Load more" adds each time
 */
export default function useListControls(filterKeys, pageSize = 24) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const debouncedQuery = useDebounce(query.trim().toLowerCase(), 250);
  const [visibleCount, setVisibleCount] = useState(pageSize);

  // Read every filter value from the URL ('all' when missing)
  const filters = {};
  filterKeys.forEach((key) => {
    filters[key] = params.get(key) ?? 'all';
  });

  // Update one URL parameter; 'all' or empty removes it
  function setParam(key, value) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === 'all') next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true }
    );
  }

  // Keep the search text in the URL too (after debounce).
  // lastWritten remembers what WE put in the URL, so we can tell our own
  // updates apart from outside ones (e.g. the navbar search box).
  const urlQuery = params.get('q') ?? '';
  const lastWritten = useRef(urlQuery);

  useEffect(() => {
    lastWritten.current = debouncedQuery;
    setParam('q', debouncedQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  // URL changed from outside -> update the input box
  useEffect(() => {
    if (urlQuery !== lastWritten.current) {
      lastWritten.current = urlQuery;
      setQuery(urlQuery);
    }
  }, [urlQuery]);

  // Whenever search/filters change, start again from the first page
  const filterSignature = filterKeys.map((key) => filters[key]).join('|');
  useEffect(() => {
    setVisibleCount(pageSize);
  }, [debouncedQuery, filterSignature, pageSize]);

  function resetAll() {
    setQuery('');
    setParams({}, { replace: true });
  }

  return {
    query,
    setQuery,
    debouncedQuery,
    filters,
    setFilter: setParam,
    visibleCount,
    loadMore: () => setVisibleCount((n) => n + pageSize),
    resetAll,
  };
}
