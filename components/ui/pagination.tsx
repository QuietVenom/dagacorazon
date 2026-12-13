import { t, type Language } from "@/lib/i18n-core";

const copy = {
  pageOf: { en: "Page {page} of {total}", es: "Página {page} de {total}", pt: "Página {page} de {total}" },
  previous: { en: "Previous page", es: "Página anterior", pt: "Página anterior" },
  next: { en: "Next page", es: "Página siguiente", pt: "Próxima página" },
};

const buttonClass =
  "min-h-11 rounded-full border border-gold-dim px-4 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-gold hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-gold-dim disabled:hover:bg-transparent";

/**
 * One page of a list. A page asked for past the end (the list shrank under a
 * filter, or an item left it) falls back to the last page.
 */
export function paginate<Item>(
  items: readonly Item[],
  page: number,
  pageSize: number,
): { items: Item[]; page: number; pageCount: number } {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(0, page), pageCount - 1);
  return {
    items: items.slice(current * pageSize, (current + 1) * pageSize),
    page: current,
    pageCount,
  };
}

/** Previous and next for a paged list; draws nothing for a single page. */
export function Pagination({
  language,
  label,
  page,
  pageCount,
  onChange,
  className = "mt-3",
}: {
  language: Language;
  /** Names the list being paged, for assistive technology. */
  label: string;
  /** Zero-based. */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav
      aria-label={label}
      data-pages={pageCount}
      className={`flex items-center justify-between gap-2 ${className}`}
    >
      <button
        type="button"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        className={buttonClass}
      >
        {t(copy.previous, language)}
      </button>
      <span aria-live="polite" className="text-center font-mono text-xs text-ash">
        {t(copy.pageOf, language)
          .replace("{page}", String(page + 1))
          .replace("{total}", String(pageCount))}
      </span>
      <button
        type="button"
        disabled={page >= pageCount - 1}
        onClick={() => onChange(page + 1)}
        className={buttonClass}
      >
        {t(copy.next, language)}
      </button>
    </nav>
  );
}
