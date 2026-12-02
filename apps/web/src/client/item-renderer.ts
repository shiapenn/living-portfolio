/**
 * Single-renderer client bridge (WP-19.0 / V33).
 * Exposes the exact server renderItem() primitive on window.lpRenderItem
 * so client scripts never maintain a parallel Item HTML builder.
 */
import './admin/toast.js';
import { renderItem } from '../primitives/item.js';

(window as unknown as Record<string, unknown>).lpRenderItem = renderItem;
