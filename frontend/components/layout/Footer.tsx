export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-bg-primary/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-text-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} CardForge. Crafted for Web3 collectors.</p>
        <div className="flex flex-wrap items-center gap-4">
          <span>Ethereum Sepolia</span>
          <span>•</span>
          <span>Smart contracts listos para integrar</span>
        </div>
      </div>
    </footer>
  );
}
