export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-line py-6 px-4 relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-faint">
        <p>{currentYear} WalletUp · Developed by Salih Emre Kocadere</p>
        <a href="#" className="hover:text-ink-muted transition-colors">GitHub</a>
      </div>
    </footer>
  );
};
