import { AppDispatch } from '../store/store';
import { issuesApi } from '../features/api/issuesApi';

/**
 * Marketplace Prefetch Service
 *
 * Warms the RTK Query cache for the marketplace's default view shortly after
 * login so the first paint is instant when the vendor navigates there.
 *
 * This intentionally does NOT fetch the entire unassigned-issues table. The
 * marketplace now filters server-side (city/state/search) and paginates on the
 * backend, so we only need to warm the small, scoped queries the page issues on
 * mount. RTK Query owns the cache lifetime (keepUnusedDataFor), so there is no
 * sessionStorage bookkeeping here.
 */

const VENDOR_ASSIGNED = false;
const DEFAULT_PAGE_SIZE = 12; // matches Marketplace itemsPerPage
const WIDE_PAGE_SIZE = 100;   // matches Marketplace maxFetchLimit (type/grouped view)

interface WarmParams {
  /** The vendor's home city, when known, so the auto-applied filter is warm. */
  city?: string;
}

class MarketplacePrefetchService {
  private dispatch: AppDispatch | null = null;
  private isRunning = false;
  private subscriptions: { unsubscribe: () => void }[] = [];

  public initialize(dispatch: AppDispatch): void {
    this.dispatch = dispatch;
  }

  public isActive(): boolean {
    return this.isRunning;
  }

  public async startPrefetch(params: WarmParams = {}): Promise<void> {
    if (!this.dispatch) {
      console.warn('Prefetch service not initialized with dispatch');
      return;
    }
    if (this.isRunning) return;

    this.isRunning = true;

    try {
      const city = params.city?.trim() || '';

      // Warm the two query shapes the marketplace uses on mount: the default
      // server-paginated first page, and the wider window used when a type or
      // grouped view is active. Warm both the unfiltered view and (if known)
      // the vendor's home-city view, since that filter auto-applies.
      const warmups = [
        { page: 1, size: DEFAULT_PAGE_SIZE, city: '' },
        { page: 1, size: WIDE_PAGE_SIZE, city: '' },
      ];
      if (city) {
        warmups.push({ page: 1, size: WIDE_PAGE_SIZE, city });
      }

      this.subscriptions = warmups.map(({ page, size, city: c }) =>
        this.dispatch!(
          issuesApi.endpoints.getPaginatedIssues.initiate({
            page,
            size,
            search: '',
            type: '',
            city: c,
            state: '',
            vendor_assigned: VENDOR_ASSIGNED,
          })
        )
      );

      await Promise.allSettled(this.subscriptions.map((s) => s as unknown as Promise<unknown>));
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.warn('Marketplace prefetch failed:', error);
      }
    } finally {
      // Release our subscriptions; the cached data lives on per keepUnusedDataFor.
      this.releaseSubscriptions();
      this.isRunning = false;
    }
  }

  public stopPrefetch(): void {
    this.releaseSubscriptions();
    this.isRunning = false;
  }

  /**
   * Backwards-compatible no-op-ish cleanup. The service no longer uses
   * sessionStorage, but we clear any legacy entries a previous build may have
   * left behind so they don't linger.
   */
  public clearPrefetchCache(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('marketplace_prefetch_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => sessionStorage.removeItem(key));
    } catch {
      /* ignore */
    }
  }

  private releaseSubscriptions(): void {
    this.subscriptions.forEach((sub) => {
      try {
        sub.unsubscribe();
      } catch {
        /* ignore */
      }
    });
    this.subscriptions = [];
  }
}

export const marketplacePrefetchService = new MarketplacePrefetchService();
