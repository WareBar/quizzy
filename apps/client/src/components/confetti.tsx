import { useEffect, useState } from "react"
import ReactConfetti from "react-confetti"

const confettiColors = ["#7567b4", "#f5b99f", "#4f8064", "#e3b341", "#d9d2f1"]

type ConfettiParticle = {
  color: string
  radius: number
  w: number
  h: number
  shape: number
}

const drawShape = function (
  this: ConfettiParticle,
  context: CanvasRenderingContext2D,
) {
  const isCircle = this.shape === 0

  context.beginPath()
  if (isCircle) {
    context.arc(0, 0, this.radius, 0, Math.PI * 2)
  } else {
    const radius = Math.min(this.w, this.h) * 0.32
    context.roundRect(-this.w / 2, -this.h / 2, this.w, this.h, radius)
  }

  context.fillStyle = this.color
  context.fill()

  context.globalAlpha *= 0.4
  context.lineWidth = 1.25
  context.strokeStyle = "#28263a"
  context.stroke()
}

const useWindowSize = () => {
  const [size, setSize] = useState(() => ({
    width: typeof window === "undefined" ? 0 : window.innerWidth,
    height: typeof window === "undefined" ? 0 : window.innerHeight,
  }))

  useEffect(() => {
    const handleResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight })

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return size
}

type ConfettiProps = {
  duration?: number
}

const Confetti = ({ duration = 6000 }: ConfettiProps) => {
  const { width, height } = useWindowSize()
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (duration === Number.POSITIVE_INFINITY) return

    const timer = window.setTimeout(() => setIsVisible(false), duration)
    return () => window.clearTimeout(timer)
  }, [duration])

  if (!isVisible) return null

  return (
    <ReactConfetti
      width={width}
      height={height}
      numberOfPieces={140}
      colors={confettiColors}
      gravity={0.12}
      wind={0.01}
      initialVelocityX={{ min: -3, max: 3 }}
      initialVelocityY={{ min: 2, max: 9 }}
      opacity={0.80}
      drawShape={drawShape}
    />
  )
}

export default Confetti
