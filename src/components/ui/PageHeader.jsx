/**
 * Title block at the top of listing pages.
 */
export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="grid-bg border-b border-line">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-14 lg:py-16">
        {eyebrow && <p className="font-mono text-xs tracking-[0.12em] text-accent uppercase">{eyebrow}</p>}
        <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-none sm:text-6xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-base leading-relaxed text-soft sm:text-lg">{description}</p>}
        {children}
      </div>
    </section>
  );
}
