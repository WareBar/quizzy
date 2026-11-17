import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "./ui/dialog"

type CardDialogsProps = {
  open?: boolean
  onOpenChange: (arg1: boolean)=>void,
  children: ReactNode
}

const CardDialogs = ({ open = false,  onOpenChange, children }: CardDialogsProps) => {
  return (
    <Dialog 
    open={open}
    onOpenChange={onOpenChange}
    >
      <DialogContent
      className={'border-2 border-b-8 border-ink'}
      >
        <DialogHeader>
          <DialogDescription render={<div />}>
            {children}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}

export default CardDialogs