/** Fixed, GPU-cheap ambient lighting behind the app (pure CSS). */
export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      <div className="absolute -top-40 left-[10%] size-[520px] animate-drift rounded-full bg-violet/[0.13] blur-[120px]" />
      <div className="absolute top-[30%] -right-40 size-[480px] animate-drift rounded-full bg-teal/[0.08] blur-[120px] [animation-delay:-8s]" />
      <div className="absolute -bottom-40 left-[35%] size-[420px] animate-drift rounded-full bg-sky/[0.07] blur-[120px] [animation-delay:-4s]" />
    </div>
  )
}
