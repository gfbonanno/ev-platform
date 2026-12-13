import type { ContactRequest } from '../domain/contact-request.js';
import { instagramProfileUrl } from '../domain/instagram.js';

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

/** Escapes text for HTML. The visitor wrote every value in this email. */
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** One line of text, so a value cannot add lines to a header. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function formatUtc(date: Date): string {
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

/**
 * The email to the team about a new contact request: the contact data, so
 * the team can look at the Instagram profile and then write to the visitor
 * from their own mailbox.
 */
export function renderContactRequestEmail(
  request: ContactRequest,
): RenderedEmail {
  const fullName = oneLine(`${request.name} ${request.surname}`);
  const profileUrl = instagramProfileUrl(request.instagram);

  const rows: Array<[label: string, value: string, href?: string]> = [
    ['Name', request.name],
    ['Surname', request.surname],
    ['Email', request.email, `mailto:${request.email}`],
    ['Birth date', request.birthDate ?? 'Not given'],
    ['Instagram', request.instagram, profileUrl ?? undefined],
    ['Received', formatUtc(request.createdAt)],
    ['Request id', request.id],
  ];

  const text = [
    'New contact request from the website.',
    '',
    ...rows.map(
      ([label, value]) => `${`${label}:`.padEnd(12)}${oneLine(value)}`,
    ),
    ...(profileUrl ? ['', `Instagram profile: ${profileUrl}`] : []),
    '',
    `Reply to this email to write to ${fullName} (${request.email}).`,
  ].join('\n');

  const htmlRows = rows
    .map(([label, value, href]) => {
      const cell = href
        ? `<a href="${escapeHtml(href)}">${escapeHtml(value)}</a>`
        : escapeHtml(value);
      return `<tr><th align="left" style="padding:4px 12px 4px 0">${label}</th><td style="padding:4px 0">${cell}</td></tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html>
<body style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">
<p>New contact request from the website.</p>
<table cellspacing="0" cellpadding="0">
${htmlRows}
</table>
<p>Reply to this email to write to ${escapeHtml(fullName)}.</p>
</body>
</html>`;

  return {
    subject: `New contact request: ${fullName}`,
    text,
    html,
  };
}
