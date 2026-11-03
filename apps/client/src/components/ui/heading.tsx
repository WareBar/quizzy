import type { ReactNode } from 'react'

export default function Heading(
    { children, level = 2, className = '' }: { children: ReactNode; level?: number; className?: string }
) {
  return (
    <div role="heading" aria-level={level} className={`heading ${className}`}>
        {children}
    </div>
  )
}
