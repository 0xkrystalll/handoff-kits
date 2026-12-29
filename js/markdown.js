// A small Markdown renderer for the subset the kits use: headings, paragraphs,
// bullet and numbered lists, fenced code, inline code, bold, and links.
// All text is escaped first, so HTML inside a kit file is shown, not executed.

const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function inline(text) {
  // Split on code spans so formatting inside them is left alone.
  return text.split(/(`[^`]+`)/).map((part) => {
    if (/^`[^`]+`$/.test(part)) return `<code>${escape(part.slice(1, -1))}</code>`;
    return escape(part)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }).join('');
}

export function renderMarkdown(source) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    const fence = line.match(/^(`{3,})/);
    if (fence) {
      const code = [];
      i++;
      while (i < lines.length && lines[i].trimEnd() !== fence[1]) code.push(lines[i++]);
      i++;
      out.push(`<pre>${escape(code.join('\n'))}</pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,4}) (.+)/);
    if (heading) {
      // The page uses h1 and h2, so "##" in a kit becomes h3.
      const level = Math.min(heading[1].length + 1, 6);
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      i++;
      continue;
    }

    const list = line.match(/^(-|\d+\.) /);
    if (list) {
      const tag = list[1] === '-' ? 'ul' : 'ol';
      const item = tag === 'ul' ? /^- (.*)/ : /^\d+\. (.*)/;
      const items = [];
      while (i < lines.length && item.test(lines[i])) items.push(`<li>${inline(lines[i++].match(item)[1])}</li>`);
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    const paragraph = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(`{3,}|#{1,4} |- |\d+\. )/.test(lines[i])) paragraph.push(lines[i++]);
    out.push(`<p>${inline(paragraph.join(' '))}</p>`);
  }
  return out.join('\n');
}
