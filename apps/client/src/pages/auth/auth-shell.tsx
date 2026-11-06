import { Check, Flame, Sparkles, Trophy } from "lucide-react"
import { Outlet, useLocation } from "react-router-dom"

import {Heading} from "../../components/ui/heading"

const marqueeRows: {
  tone: string
  duration: string
  reverse?: boolean
  uppercase?: boolean
  items: string[]
}[] = [
  {
    tone: "bg-[var(--lavender)] text-[var(--primary-dark)]",
    duration: "48s",
    items: ["Science", "History", "Art", "Music", "Geography", "Space", "Literature", "Film", "Nature", "Pop culture"],
  },
  {
    tone: "bg-[var(--ink)] text-white",
    duration: "64s",
    reverse: true,
    uppercase: false,
    items: [
      "Which planet has the most moons?",
      "Who painted the Mona Lisa?",
      "What is the capital of Iceland?",
      "How many bones are in the human body?",
      "What year did Apollo 11 land on the Moon?",
    ],
  },
  {
    tone: "bg-[var(--sage)] text-[var(--success)]",
    duration: "54s",
    items: ["Learn as you play", "Big questions", "Bright minds", "Aha moments", "Keep your streak", "Quiz night", "Stay curious"],
  },
  {
    tone: "bg-[var(--peach)] text-[#8b5140]",
    duration: "60s",
    reverse: true,
    uppercase: false,
    items: [
      "What is the largest ocean?",
      "Who wrote Romeo and Juliet?",
      "What is the speed of light?",
      "Which element has the symbol Fe?",
      "What language is spoken in Brazil?",
    ],
  },
  {
    tone: "bg-[var(--cream)] text-[#8b6a2e]",
    duration: "50s",
    items: ["Astronomy", "Biology", "Geography", "Literature", "Music", "Film", "Food", "Sports", "Technology"],
  },
]

const marqueeStyles = `
@keyframes auth-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .auth-marquee-track { animation: none !important; }
}
`

function MarqueeRow({
  tone,
  duration,
  reverse,
  uppercase = true,
  items,
}: {
  tone: string
  duration: string
  reverse?: boolean
  uppercase?: boolean
  items: string[]
}) {
  return (
    <div className={`flex overflow-hidden border-y border-black/5 ${tone}`}>
      <div
        className="auth-marquee-track flex w-max shrink-0"
        style={{ animation: `auth-marquee ${duration} linear infinite${reverse ? " reverse" : ""}` }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {items.map((item) => (
              <span
                key={`${copy}-${item}`}
                className={
                  "flex items-center gap-3 whitespace-nowrap px-3 py-2.5 text-[11px] font-black tracking-[0.16em] sm:py-3 sm:text-xs " +
                  (uppercase ? "uppercase" : "")
                }
              >
                {item}
                <span className="text-[0.85em] opacity-50">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AuthShell() {
  const { pathname } = useLocation()
  const isSignup = pathname.startsWith("/signup")

  const title = isSignup ? (
    <>Curiosity looks<br />good on you.</>
  ) : (
    <>Quiz night,<br />every night.</>
  )

  const description = isSignup
    ? "Play quick quizzes, keep a streak and find your people on the leaderboard."
    : "Your streak, scores and favourite topics are waiting exactly where you left them."

  const quiz = isSignup
    ? {
        category: "Art · Q7",
        progress: "3 / 10",
        prompt: "Who painted the Mona Lisa?",
        answers: ["Leonardo da Vinci", "Michelangelo", "Claude Monet"],
        points: "+150 pts",
        leader: "TB",
        leaderText: "Theo just joined the board",
      }
    : {
        category: "Science · Q4",
        progress: "4 / 10",
        prompt: "Which planet has the most moons?",
        answers: ["Saturn", "Jupiter", "Neptune"],
        points: "+120 pts",
        leader: "MC",
        leaderText: "Maya is #1 this week",
      }

  return (
    <div className="relative isolate flex min-h-[calc(100vh-88px)] items-center overflow-hidden bg-background px-4 py-10 sm:px-6 lg:py-14">
      <style>{marqueeStyles}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex flex-col justify-evenly gap-3 overflow-hidden opacity-80 dark:opacity-30">
        {marqueeRows.map((row, index) => (
          <div key={row.tone} className={"w-[104%] -ml-[2%] " + (index % 2 === 0 ? "-rotate-2" : "rotate-1")}>
            <MarqueeRow {...row} />
          </div>
        ))}
      </div>

      <div className="relative mx-auto flex w-full max-w-lg flex-col overflow-hidden rounded-[32px] border border-border bg-card shadow-[var(--shadow)] lg:max-w-6xl lg:flex-row">
        <aside className="relative hidden overflow-hidden bg-[var(--lavender)] p-8 dark:bg-secondary/60 lg:flex lg:w-[48%] lg:shrink-0 lg:flex-col lg:justify-between lg:p-10 xl:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border-[22px] border-white/30 dark:border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rotate-12 rounded-[48px] bg-[var(--peach)] opacity-60 dark:opacity-15" />
          <span aria-hidden="true" className="pointer-events-none absolute right-8 top-[26%] text-6xl font-black text-[var(--primary)] opacity-25">?</span>
          <span aria-hidden="true" className="pointer-events-none absolute bottom-12 right-10 text-4xl font-black text-[var(--peach)]">+</span>

          <div className="relative">
            <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-primary">
              <Sparkles size={14} /> {isSignup ? "Join the club" : "Welcome back"}
            </span>
            <Heading level={1} className="mt-4 text-[clamp(36px,3.6vw,48px)]">
              {title}
            </Heading>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="relative my-8 flex flex-1 items-center justify-center">
            <div className="relative w-full max-w-[320px]">
              <div className="absolute -left-5 -top-5 z-10 flex -rotate-6 items-center gap-1.5 rounded-full border-2 border-[var(--ink)] bg-[var(--cream)] px-3 py-1.5 text-[11px] font-black text-[var(--ink)] shadow-[3px_3px_0_rgba(40,38,58,.15)]">
                <Flame size={14} className="text-[#c96a3f]" /> 12 day streak
              </div>

              <div className="-rotate-2 rounded-[28px] border border-border bg-card p-5 shadow-[0_20px_45px_rgba(59,53,83,.16)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">{quiz.category}</span>
                  <span className="rounded-full bg-[var(--cream)] px-2.5 py-1 text-[10px] font-black text-[#8b6a2e]">{quiz.progress}</span>
                </div>
                <p className="mt-4 text-[17px] font-extrabold leading-snug text-foreground">
                  {quiz.prompt}
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {quiz.answers.map((answer, index) => (
                    <div
                      key={answer}
                      className={
                        index === 0
                          ? "flex items-center gap-2.5 rounded-xl border-2 border-primary bg-secondary/60 px-3 py-2 text-[13px] font-bold text-foreground"
                          : "flex items-center gap-2.5 rounded-xl border border-border px-3 py-2 text-[13px] font-bold text-muted-foreground"
                      }
                    >
                      <span
                        className={
                          index === 0
                            ? "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary text-[10px] font-black text-primary-foreground"
                            : "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-muted text-[10px] font-black text-foreground"
                        }
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      {answer}
                      {index === 0 && <Check size={16} className="ml-auto text-primary" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="absolute -right-4 bottom-14 rotate-3 rounded-2xl border border-border bg-[var(--sage)] px-3 py-2 text-xs font-black text-[var(--success)] shadow-md">
                {quiz.points}
              </div>

              <div className="absolute -bottom-7 left-4 flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-3 shadow-md">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lavender)] text-[9px] font-black text-[var(--primary-dark)]">{quiz.leader}</span>
                <Trophy size={13} className="text-[#d0923a]" />
                <span className="text-[11px] font-extrabold text-foreground">{quiz.leaderText}</span>
              </div>
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <span className="avatar-stack text-[var(--ink)]"><i>MC</i><i>TB</i><i>NA</i></span>
            <p className="text-xs font-semibold leading-snug text-muted-foreground">
              <strong className="text-foreground">12,000+</strong> curious minds playing today
            </p>
          </div>
        </aside>

        <div className="flex w-full min-w-0 flex-col justify-center p-6 sm:p-8 lg:flex-1 lg:border-l lg:border-border lg:p-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="logo-mark"><Sparkles size={18} strokeWidth={2} /></span>
            <span className="text-xl font-black tracking-tight text-foreground">Quizzy</span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
