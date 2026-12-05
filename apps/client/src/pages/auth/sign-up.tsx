import { useState } from "react"

import { ArrowRight, LockKeyhole, Mail, User } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import { Button } from "../../components/ui/button"
import {Heading} from "../../components/ui/heading"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { useAuth } from "../../context/auth-context";
import GoogleLoginButton from "../../components/google-login-button"




export function SignupPage() {
  const [registering, setRegistering] = useState(false)


  const {register} = useAuth()
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
 
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
    e.preventDefault()
    setRegistering(true)
    const result = await register({
      firstName,
      lastName,
      email,
      username,
      password,
    })

    if (result.success){
      setRegistering(false)

      console.log(`${firstName} registered succsesfully`)
      navigate("/dashboard/home")
    } else {
      console.log(result.error?? "We couldn't sign you in. Check your username and password.")
    }
    
    setRegistering(false)

    
  }

  const inputClasses =
    "h-12 rounded-2xl border-border bg-muted/40 pl-11 pr-4 text-sm font-semibold shadow-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:bg-input/30"
  const labelClasses =
    "text-xs font-extrabold uppercase tracking-[0.09em] text-muted-foreground"
  const iconClasses =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
 
  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto w-full max-w-[400px]">
      <div>
        <Heading level={2} className="mt-3 text-[clamp(28px,4vw,36px)]">
          Create your account
        </Heading>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          A few details and you&apos;re ready to play.
        </p>
      </div>

      <div className="mt-7 flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="firstName" className={labelClasses}>
              First name
            </Label>
            <div className="relative">
              <span className={iconClasses}>
                <User size={18} strokeWidth={2} />
              </span>
              <Input
                id="firstName"
                placeholder="John"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={inputClasses}
              />
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="lastName" className={labelClasses}>
              Last name
            </Label>
            <div className="relative">
              <span className={iconClasses}>
                <User size={18} strokeWidth={2} />
              </span>
              <Input
                id="lastName"
                placeholder="Doe"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={inputClasses}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className={labelClasses}>
            Email
          </Label>
          <div className="relative">
            <span className={iconClasses}>
              <Mail size={18} strokeWidth={2} />
            </span>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="username" className={labelClasses}>
            Username
          </Label>
          <div className="relative">
            <span className={iconClasses}>
              <User size={18} strokeWidth={2} />
            </span>
            <Input
              id="username"
              placeholder="johndoe"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className={labelClasses}>
            Password
          </Label>
          <div className="relative">
            <span className={iconClasses}>
              <LockKeyhole size={18} strokeWidth={2} />
            </span>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>
      </div>

      <Button
        type="submit"
        disabled={registering}
        className="button full-button mt-7 h-12 w-full text-sm font-extrabold"
      >
        {registering ? "Creating your account..." : "Create account"}
        <ArrowRight size={18} strokeWidth={2} />
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-extrabold text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>

      <div className="flex flex-row items-center gap-2 my-2 text-sm">
        <hr className="w-full" />
        <p>or</p>
        <hr className="w-full" />
      </div>

      <GoogleLoginButton text="signup_with" />
    </form>
  )
}
