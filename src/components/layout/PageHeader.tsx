interface PageHeaderProps {
  title: string;
  description?: string;
  /** Small tracked Latin label above the title, editorial style. */
  eyebrow?: string;
  action?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  action,
}: PageHeaderProps) {
  return (
    <header className="mb-8 border-b border-border pb-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="eyebrow mb-2" lang="en">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-2xl font-semibold leading-tight text-ink">
            {title}
          </h1>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
    </header>
  );
}

/** Section heading: hairline rule + tracked label. Used inside pages. */
export function SectionLabel({
  children,
  en,
  action,
}: {
  children: React.ReactNode;
  en?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-border pb-2">
      <div className="flex items-baseline gap-2.5">
        <h2 className="text-sm font-medium text-ink">{children}</h2>
        {en ? (
          <span className="eyebrow" lang="en">
            {en}
          </span>
        ) : null}
      </div>
      {action}
    </div>
  );
}
