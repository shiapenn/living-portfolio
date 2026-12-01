import { adaptDataSource, type WebDataClient } from '../../lib/data-source.js';
import { escapeHtml } from '../../lib/html.js';
import { renderAdminShell, renderPageTemplate } from '../../layouts/admin-shell.js';
import { renderActionBar, renderField } from '../../primitives/index.js';
import { renderPageNotice, renderStatusLine } from '../../components/index.js';
import { ADMIN_API_CLIENT_SCRIPT } from '../../lib/admin-api-client.js';

export async function renderAdminQuickLogPage(
  repo: WebDataClient,
  options: { nonce?: string; siteName?: string } = {}
): Promise<string> {
  repo = adaptDataSource(repo);
  const ventures = await repo.listVentures().catch(() => []);

  const ventureOptions = [
    { value: '', label: 'None' },
    ...ventures.map((v) => ({ value: v.id, label: v.name })),
  ];

  const formHtml = `
    <form id="quick-log-form" class="lp-stack lp-gap-group" novalidate>
      <div class="lp-stack lp-gap-related">
        ${renderField({
          id: 'ql-happened',
          name: 'happened',
          label: 'What happened',
          kind: 'textarea',
          rows: 3,
          required: true,
          placeholder: 'Shipped the migration, ran the load test, or resolved an incident...',
        })}
        ${renderField({
          id: 'ql-decided',
          name: 'decided',
          label: 'What was decided',
          kind: 'textarea',
          rows: 2,
          placeholder: 'Optional decision or trade-off made...',
        })}
        ${renderField({
          id: 'ql-learned',
          name: 'learned',
          label: 'What was learned',
          kind: 'textarea',
          rows: 2,
          placeholder: 'Optional lesson, metric, or follow-up...',
        })}
        ${renderField({
          id: 'ql-venture',
          name: 'venture_id',
          label: 'Venture',
          kind: 'select',
          options: ventureOptions,
        })}
      </div>

      <div class="lp-stack lp-gap-related">
        ${renderActionBar({
          level: 'page',
          primary: { id: 'btn-ql-save', label: 'Save', variant: 'primary', type: 'submit' },
        })}

        ${renderStatusLine({ id: 'ql-status', message: '', className: 'lp-is-hidden' })}
        ${renderPageNotice({ id: 'ql-error', tone: 'danger', message: '', role: 'none', hidden: true })}
      </div>
    </form>

    <script${options.nonce ? ` nonce="${escapeHtml(options.nonce)}"` : ''}>
      (function() {
        ${ADMIN_API_CLIENT_SCRIPT}
        const form = document.getElementById('quick-log-form');
        const happenedEl = document.getElementById('ql-happened');
        const decidedEl = document.getElementById('ql-decided');
        const learnedEl = document.getElementById('ql-learned');
        const ventureEl = document.getElementById('ql-venture');
        const saveBtn = document.getElementById('btn-ql-save');
        const statusEl = document.getElementById('ql-status');
        const errorEl = document.getElementById('ql-error');
        const alertIconSvg = '<svg class="lp-icon lp-field-error-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

        function setFieldError(inputEl, msg) {
          if (!inputEl) return;
          const field = inputEl.closest('[data-c="Field"]');
          if (!field) return;
          const errId = inputEl.id + '-error';
          let errNode = document.getElementById(errId);
          if (msg) {
            field.classList.add('lp-field-has-error');
            inputEl.setAttribute('aria-invalid', 'true');
            inputEl.setAttribute('aria-describedby', errId);
            if (!errNode) {
              errNode = document.createElement('p');
              errNode.id = errId;
              errNode.className = 'lp-field-error';
              errNode.setAttribute('data-purpose', 'feedback');
              errNode.setAttribute('data-scenario', 'field-validation');
              field.appendChild(errNode);
            }
            errNode.setAttribute('role', 'alert');
            errNode.hidden = false;
            errNode.classList.remove('lp-is-hidden');
            errNode.innerHTML = alertIconSvg + '<span>' + String(msg).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
          } else {
            field.classList.remove('lp-field-has-error');
            inputEl.removeAttribute('aria-invalid');
            inputEl.removeAttribute('aria-describedby');
            if (errNode) {
              errNode.textContent = '';
              errNode.removeAttribute('role');
              errNode.hidden = true;
              errNode.classList.add('lp-is-hidden');
            }
          }
        }

        function showActionError(msg) {
          if (!errorEl) return;
          const body = errorEl.querySelector('.lp-notice-text') || errorEl;
          body.textContent = msg || '';
          errorEl.setAttribute('data-scenario', 'action-error');
          if (msg) {
            errorEl.setAttribute('role', 'alert');
            errorEl.removeAttribute('hidden');
            errorEl.classList.remove('lp-is-hidden');
          } else {
            errorEl.removeAttribute('role');
            errorEl.setAttribute('hidden', '');
            errorEl.classList.add('lp-is-hidden');
          }
        }

        function showStatus(text) {
          if (!statusEl) return;
          statusEl.textContent = text || '';
          if (text) {
            statusEl.removeAttribute('hidden');
            statusEl.classList.remove('lp-is-hidden');
          } else {
            statusEl.setAttribute('hidden', '');
            statusEl.classList.add('lp-is-hidden');
          }
        }

        if (happenedEl) {
          happenedEl.addEventListener('input', function() {
            if (happenedEl.value.trim()) setFieldError(happenedEl, '');
          });
        }

        if (form) {
          form.addEventListener('submit', async function(e) {
            e.preventDefault();
            showActionError('');
            showStatus('');
            setFieldError(happenedEl, '');
            const happened = happenedEl ? happenedEl.value.trim() : '';
            const decided = decidedEl ? decidedEl.value.trim() : '';
            const learned = learnedEl ? learnedEl.value.trim() : '';
            const ventureId = ventureEl && ventureEl.value ? ventureEl.value : null;

            if (!happened) {
              setFieldError(happenedEl, 'Enter what happened before saving.');
              if (happenedEl) happenedEl.focus();
              return;
            }

            const parts = ['## What happened\\n\\n' + happened];
            if (decided) parts.push('## What was decided\\n\\n' + decided);
            if (learned) parts.push('## What was learned\\n\\n' + learned);
            const bodyMd = parts.join('\\n\\n');
            const firstLine = happened.split('\\n')[0].trim().slice(0, 72);
            const title = firstLine || 'Quick log';
            const slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'quick-log';
            const slug = slugBase + '-' + Date.now().toString(36).slice(-5);

            if (saveBtn) saveBtn.setAttribute('aria-busy', 'true');
            try {
              const res = await apiClient('/api/entries', {
                method: 'POST',
                body: JSON.stringify({
                  title: title,
                  slug: slug,
                  profile: 'work-log',
                  visibility: 'private',
                  venture_id: ventureId,
                  body_md: bodyMd,
                }),
              });
              if (res.ok) {
                if (happenedEl) happenedEl.value = '';
                if (decidedEl) decidedEl.value = '';
                if (learnedEl) learnedEl.value = '';
                showStatus('Saved private draft: ' + title);
              } else {
                const data = await res.json().catch(function() { return {}; });
                showActionError(data.error || ('Save failed (HTTP ' + res.status + ').'));
              }
            } catch {
              showActionError('Network error saving quick log.');
            } finally {
              if (saveBtn) saveBtn.removeAttribute('aria-busy');
            }
          });
        }
      })();
    </script>
  `;

  const content = renderPageTemplate({
    title: 'Quick Log',
    description: 'Capture what happened, what was decided, and what was learned as a private draft.',
    archetype: 'form',
    bodyHtml: formHtml,
  });

  return renderAdminShell('Quick Log', '/admin/quick-log', content, {
    nonce: options.nonce,
    siteName: options.siteName,
  });
}
