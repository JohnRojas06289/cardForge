export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="surface-panel gold-ring w-full max-w-5xl rounded-[2rem] p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-gold-light/80">
              Access CardForge
            </p>
            <h1 className="text-4xl sm:text-5xl">Enter the forge</h1>
            <p className="max-w-lg text-base leading-7 text-text-secondary">
              Autenticación dual: primero sesión con Clerk, luego wallet para firmar
              transacciones en Sepolia.
            </p>
          </div>
          <div className="flex justify-center">{children}</div>
        </div>
      </div>
    </div>
  );
}
