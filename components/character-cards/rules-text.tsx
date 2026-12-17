import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * A card feature's rules text as the card prints it: its lists, its
 * emphasised option names, and its notes, never the Markdown source. The
 * text takes the size and colour of the place that shows it.
 */
export function RulesText({ children, className = "" }: { children?: string | null; className?: string }) {
  if (!children) return null;
  return (
    <div className={`rules-text ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
