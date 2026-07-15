import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import notify from '@/helpers/notify';

const LOOKS_LIKE_COMMAND =
  /^(npm |npx |yarn |pnpm |node |git |cd |curl |mkdir |touch |export |docker |sudo |cat |ls |brew |pip |python |go |cargo )/i;

const looksLikeCodeParagraph = (text) => {
  const t = text.trim();
  if (!t) return false;
  if (LOOKS_LIKE_COMMAND.test(t)) return true;
  if (/^(const |let |var |function |import |export |require\(|await |async |class )/i.test(t)) return true;
  if (t.includes('{') || t.includes('}') || t.includes(';') || t.includes('=>')) return true;
  if (/^https?:\/\//i.test(t) && t.length < 120) return true;
  return false;
};

const detectLabel = (text) => {
  if (LOOKS_LIKE_COMMAND.test(text.trim()) || /^https?:\/\//i.test(text.trim())) return 'bash';
  if (/require\(|module\.exports|process\./.test(text)) return 'javascript';
  if (/import |export |=>|const |let /.test(text)) return 'javascript';
  return 'code';
};

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify.success('Copied to clipboard');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      notify.error('Could not copy');
    }
  };

  return (
    <button type="button" className="blog-code__copy" onClick={handleCopy} aria-label="Copy code">
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
};

const CodeFrame = ({ code, label = 'code', variant = 'code' }) => (
  <div className={`blog-code blog-code--${variant}`}>
    <div className="blog-code__chrome">
      <div className="blog-code__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <span className="blog-code__label">
        {variant === 'command' ? <Terminal size={12} /> : null}
        {label}
      </span>
      <CopyButton text={code} />
    </div>
    <pre className="blog-code__pre">
      <code>{code}</code>
    </pre>
  </div>
);

/**
 * Renders blog HTML and upgrades <pre>/<code> (and code-like paragraphs)
 * into mini non-executable editor frames with a copy button.
 */
const BlogProse = ({ html = '', className = '' }) => {
  const nodes = useMemo(() => {
    if (typeof window === 'undefined' || !html) return [];
    const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
    const root = doc.getElementById('root');
    if (!root) return [];

    const result = [];
    let pendingCodeLines = [];

    const flushPending = () => {
      if (!pendingCodeLines.length) return;
      const code = pendingCodeLines.join('\n');
      const label = detectLabel(code);
      result.push({
        type: 'code',
        key: `pending-${result.length}`,
        code,
        label,
        variant: label === 'bash' ? 'command' : 'code',
      });
      pendingCodeLines = [];
    };

    Array.from(root.childNodes).forEach((node, index) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.textContent?.trim()) {
          flushPending();
          result.push({ type: 'html', key: `t-${index}`, html: node.textContent });
        }
        return;
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const el = node;

      if (el.tagName === 'PRE') {
        flushPending();
        const code = el.textContent || '';
        const lang =
          el.querySelector('code')?.className?.match(/language-([\w-]+)/)?.[1] ||
          detectLabel(code);
        result.push({
          type: 'code',
          key: `pre-${index}`,
          code,
          label: lang,
          variant: lang === 'bash' || lang === 'shell' ? 'command' : 'code',
        });
        return;
      }

      // TipTap sometimes stores a single-line snippet as <p><code>…</code></p>
      if (
        el.tagName === 'P' &&
        el.childNodes.length === 1 &&
        el.firstElementChild?.tagName === 'CODE'
      ) {
        flushPending();
        const code = el.textContent || '';
        const label = detectLabel(code);
        result.push({
          type: 'code',
          key: `pc-${index}`,
          code,
          label,
          variant: label === 'bash' ? 'command' : 'code',
        });
        return;
      }

      // Consecutive plain paragraphs that look like code → one code frame later
      if (el.tagName === 'P' && looksLikeCodeParagraph(el.textContent || '')) {
        pendingCodeLines.push((el.textContent || '').trimEnd());
        return;
      }

      flushPending();
      result.push({ type: 'html', key: `h-${index}`, html: el.outerHTML });
    });

    flushPending();
    return result;
  }, [html]);

  const containerRef = useRef(null);

  useEffect(() => {
    // Soften bare leftover <code> that wasn't upgraded
    const root = containerRef.current;
    if (!root) return;
    root.querySelectorAll('pre:not(.blog-code__pre)').forEach((pre) => {
      pre.classList.add('blog-code__legacy');
    });
  }, [nodes]);

  if (!html) return null;

  return (
    <div className={`blog-prose ${className}`.trim()} ref={containerRef}>
      {nodes.map((node) => {
        if (node.type === 'code') {
          return (
            <CodeFrame
              key={node.key}
              code={node.code}
              label={node.label}
              variant={node.variant}
            />
          );
        }
        return (
          <div
            key={node.key}
            className="blog-prose__chunk"
            dangerouslySetInnerHTML={{ __html: node.html }}
          />
        );
      })}
    </div>
  );
};

export default BlogProse;
