import { useState } from "react"

import { ArrowRight, LockKeyhole, User } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import { Button } from "../../components/ui/button"
import {Heading} from "../../components/ui/heading"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { useAuth } from "../../context/auth-context"
import { useToast } from "../../hooks/useToast"
import GoogleLoginButton from "../../components/google-login-button"




export function LoginPage() {
  const {toast} = useToast()
  const {login} = useAuth()
  const [logging, setLogging] = useState(false)
  const navigate = useNavigate()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async(e: React.FormEvent<HTMLFormElement>)=> {
    e.preventDefault()
    // Replace with your real authentication call
    if (!username || !password) return
    setLogging(true)
    const result = await login(username, password)
    if (result.success){
      setLogging(false)
      toast.success(
        `${username} logged in successfully`,
        'Welcome back quizzier'
      )
      navigate("/dashboard/home")
    } else{
      toast.error(result.error?.code ?? "UNKNOWN", result.error?.detail)
    }
    setLogging(false)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[400px]">
      <div>
        <Heading level={2} className="mt-3 text-[clamp(28px,4vw,36px)]">
          Sign in to your account
        </Heading>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Enter your details below to jump back into the fun.
        </p>
      </div>

      <div className="mt-7 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="username" className="text-xs font-extrabold uppercase tracking-[0.09em] text-muted-foreground">
            Username
          </Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
              <User size={18} strokeWidth={2} />
            </span>
            <Input
              id="username"
              type="text"
              placeholder="your username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="h-12 rounded-2xl border-border bg-muted/40 pl-11 pr-4 text-sm font-semibold shadow-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:bg-input/30"
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-xs font-extrabold uppercase tracking-[0.09em] text-muted-foreground">
            Password
          </Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
              <LockKeyhole size={18} strokeWidth={2} />
            </span>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-12 rounded-2xl border-border bg-muted/40 pl-11 pr-4 text-sm font-semibold shadow-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:bg-input/30"
            />
          </div>
        </div>
      </div>



      <Button
        type="submit"
        disabled={logging}
        className="button full-button mt-7 h-12 w-full text-sm font-extrabold"
      >
        {logging ? "Signing you in..." : "Sign in"}
        <ArrowRight size={18} strokeWidth={2} />
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Quizzy?{" "}
        <Link to="/signup" className="font-extrabold text-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>


      <div className="flex flex-row items-center gap-2 my-2 text-sm">
        <hr
        className="w-full"
        />
        <p>or</p>
        <hr
        className="w-full"
        />
      </div>


      <GoogleLoginButton/>
    </form>
  )
}
