export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-3 px-4 pt-6 pb-24 font-mono text-xs text-muted sm:px-8 sm:pb-6 lg:px-14">
        <span>ARMORY.CS2 · SE 3355 MIDTERM · REACT + TAILWIND</span>
        <span>
          Data:{' '}
          <a
            href="https://github.com/ByMykel/CSGO-API"
            target="_blank"
            rel="noreferrer"
            className="text-soft underline-offset-4 hover:text-accent hover:underline"
          >
            ByMykel CSGO-API
          </a>{' '}
          · Fan project, not affiliated with Valve
        </span>
      </div>
    </footer>
  );
}
