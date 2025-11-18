
import React, { useMemo } from 'react';

interface MarkdownPreviewProps {
  markdown: string;
}

// NOTE: This is a simplified Markdown to HTML converter.
// For a production app, a more robust library like 'marked' or 'react-markdown' is recommended.
const convertMarkdownToHTML = (markdown: string) => {
  let html = markdown
    // Headings
    .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mb-4 mt-6 border-b border-gray-600 pb-2">$1</h1>')
    .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mb-3 mt-5 border-b border-gray-600 pb-2">$1</h2>')
    .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mb-2 mt-4">$1</h3>')
    .replace(/^#### (.*$)/gim, '<h4 class="text-lg font-bold mb-2 mt-3">$1</h4>')
    // Bold and Italic
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
     // Images
    .replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2" class="my-4 rounded-lg shadow-lg mx-auto" />')
    // Links
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:underline">$1</a>')
    // Inline code
    .replace(/`(.*?)`/g, '<code class="bg-gray-700 text-yellow-300 rounded px-1.5 py-1 text-sm">$1</code>')
    // Blockquotes
    .replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-gray-500 pl-4 italic my-4 text-gray-400">$1</blockquote>')
    // Unordered lists
    .replace(/^\* (.*$)/gim, '<ul class="list-disc list-inside ml-4"><li class="mb-1">$1</li></ul>')
    .replace(/^\- (.*$)/gim, '<ul class="list-disc list-inside ml-4"><li class="mb-1">$1</li></ul>')
    // Collapse consecutive list items into single list
    .replace(/<\/ul>\s?<ul>/g, '')
    // Code blocks
    .replace(/```(\w+)?\n([\s\S]*?)\n```/g, (_match, lang, code) => {
        const language = lang || 'bash';
        return `<div class="bg-gray-800 rounded-md my-4"><div class="bg-gray-700 text-gray-300 px-4 py-2 rounded-t-md text-sm font-mono">${language}</div><pre><code class="block overflow-x-auto p-4 text-sm">${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre></div>`;
    })
    // Paragraphs (and line breaks)
    .replace(/\n/g, '<br />')
    .replace(/<br \/>\s*<br \/>/g, '</p><p class="mb-4">')
    
    // Wrap the whole thing in a paragraph
    html = `<p class="mb-4">${html}</p>`;
    
    // Cleanup empty paragraphs
    html = html.replace(/<p class="mb-4"><\/p>/g, '');

  return html;
};

export const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ markdown }) => {
  const processedHtml = useMemo(() => convertMarkdownToHTML(markdown), [markdown]);

  return (
    <div
      className="prose prose-invert prose-p:mb-4 prose-headings:text-gray-100 prose-a:text-blue-400 max-w-none p-4"
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );
};
