import { escapeHtml } from "../../lib/html.js";
import { renderLayout } from "../../layouts/public-shell.js";

export function renderNotFoundPage(
  message?: string,
  activePath: string = '/'
): string {
  const content = `
    <div class="empty-state pub-empty pub-prose">
      <h1 class="pub-m-0">404 - Page not found</h1>
      <p class="pub-muted pub-m-0">
        ${escapeHtml(message || 'The page or record you requested does not exist or may have been moved.')}
      </p>
      <div class="pub-row pub-mt-md pub-justify-center">
        <a href="/book" class="btn btn-primary">Book a conversation</a>
        <a href="/" class="btn btn-secondary">Return to Home Page</a>
      </div>
    </div>
  `;
  return renderLayout('404 - Page not found', activePath, content);
}
