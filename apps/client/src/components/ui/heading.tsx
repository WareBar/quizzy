import type { ReactNode } from 'react'

export function Heading(
    { children, level = 2, className = '' }: { children: ReactNode; level?: number; className?: string }
) {
  return (
    <div role="heading" aria-level={level} className={`heading ${className}`}>
        {children}
    </div>
  )
}



export function PageHeading(
    { upper, text, subText, orientation = "normal" }: { upper: string; text: string; subText: string, orientation?: "normal" | "center" }
){
  return (
      <section className="welcome">
          <div
          className={orientation === 'center'? 'flex flex-col items-center justify-center w-full':""}
          >
              <span className="eyebrow">{upper}</span>
              <Heading level={1}>{text}</Heading>
              <p>{subText}</p>        
          </div>
      </section>
  )
}