import type { CSSProperties } from "react"

import { cn } from "../lib/utils"
import Icon from "./icon"

interface MascotProps {
  className?: string
  style?: CSSProperties
}

export default function Mascot({ className, style }: MascotProps) {
  return <div className={cn("mascot-scene", className)} style={style} aria-label="Friendly Quizzy mascot waving">
    <span className="doodle doodle-one">?</span><span className="doodle doodle-two">+</span>
    <div className="mascot-shadow" />
    <div className="mascot">
      <div className="mascot-ear left" /><div className="mascot-ear right" />
      <div className="mascot-face"><span className="eye left" /><span className="eye right" /><span className="cheek left" /><span className="cheek right" /><span className="smile" /></div>
      <div className="mascot-arm"><span /><i /><i /><i /></div>
      <div className="mascot-card"><Icon name="check" size={22} /></div>
    </div>
  </div>
}
