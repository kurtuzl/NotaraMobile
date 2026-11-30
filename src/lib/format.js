// Small text helpers.

/** Short time for cards: "now", "5m ago", "3h ago", "2d ago", "4w ago", "Nov 2". */
export function timeAgo(iso) {
  const date = new Date(iso);
  const diff = Math.max(0, Date.now() - date.getTime()) / 1000;
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Turns note content into lines the card can show:
 *   "- [ ] task" / "- [x] task" -> checklist item
 *   "# Heading"                 -> heading
 *   "- item"                    -> bullet
 */
export function previewLines(content, limit = 9) {
  const out = [];
  for (const raw of String(content || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      if (out.length && out[out.length - 1].type !== 'space') out.push({ type: 'space' });
      continue;
    }
    let m;
    if ((m = line.match(/^[-*]\s*\[( |x|X)\]\s*(.*)$/))) out.push({ type: 'check', done: m[1].toLowerCase() === 'x', text: m[2] });
    else if ((m = line.match(/^#{1,3}\s+(.*)$/))) out.push({ type: 'heading', text: m[1] });
    else if ((m = line.match(/^[-*•]\s+(.*)$/))) out.push({ type: 'bullet', text: m[1] });
    else out.push({ type: 'text', text: line });
    if (out.length >= limit) break;
  }
  if (out.length && out[out.length - 1].type === 'space') out.pop();
  return out;
}
