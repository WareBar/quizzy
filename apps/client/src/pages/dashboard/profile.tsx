import { useState, type FormEvent } from "react"
import { Eye, EyeOff, LockKeyhole, Pencil, UserRound } from "lucide-react"

import { Button } from "../../components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card"
import { PageHeading } from "../../components/ui/heading"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import UpdateUserAvatarDialog from "../../components/update-user-avatar-dialog"
import { useAuth } from "../../context/auth-context"
import { cn } from "../../lib/utils"
import api from "../../utils/api"


type PersonalInfo = {
  firstName: string
  lastName: string
  email: string
}

type PasswordFields = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

type FieldErrors<T> = Partial<Record<keyof T, string>>

const emptyPasswords: PasswordFields = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

const labelClasses =
  "text-xs font-extrabold uppercase tracking-[0.09em] text-muted-foreground"
const inputClasses =
  "h-12 rounded-2xl border-border bg-muted/40 px-4 text-sm font-semibold shadow-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 disabled:opacity-60 dark:bg-input/30 read-only:opacity-70"
const cardClasses =
  "h-full rounded-2xl border-2 border-b-8 border-ink bg-card text-card-foreground ring-0"

const validatePersonalInfo = (values: PersonalInfo): FieldErrors<PersonalInfo> => {
  const errors: FieldErrors<PersonalInfo> = {}

  if (!values.firstName.trim()) errors.firstName = "First name is required."
  if (!values.lastName.trim()) errors.lastName = "Last name is required."

  if (!values.email.trim()) {
    errors.email = "Email is required."
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address."
  }

  return errors
}

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("Could not read the selected image"))
    reader.readAsDataURL(file)
  })

const validatePasswords = (values: PasswordFields): FieldErrors<PasswordFields> => {
  const errors: FieldErrors<PasswordFields> = {}

  if (!values.currentPassword) errors.currentPassword = "Current password is required."

  if (!values.newPassword) {
    errors.newPassword = "New password is required."
  } else if (values.newPassword.length < 8) {
    errors.newPassword = "Use at least 8 characters."
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your new password."
  } else if (values.newPassword !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match."
  }

  return errors
}


type TextFieldProps = {
  id: string
  label: string
  value: string
  readOnly?: boolean
  type?: "text" | "email"
  autoComplete?: string
  placeholder?: string
  error?: string
  onChange: (value: string) => void
}

const TextField = ({
  id,
  label,
  value,
  readOnly,
  type = "text",
  autoComplete,
  placeholder,
  error,
  onChange,
}: TextFieldProps) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor={id} className={labelClasses}>
      {label}
    </Label>
    <Input
      id={id}
      type={type}
      value={value}
      readOnly={readOnly}
      autoComplete={autoComplete}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={cn(inputClasses, error && "border-destructive")}
    />
    {error && (
      <p id={`${id}-error`} className="text-xs font-medium text-destructive">
        {error}
      </p>
    )}
  </div>
)

type PasswordFieldProps = {
  id: string
  label: string
  value: string
  disabled?: boolean
  autoComplete: string
  error?: string
  onChange: (value: string) => void
}

const PasswordField = ({
  id,
  label,
  value,
  disabled,
  autoComplete,
  error,
  onChange,
}: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className={labelClasses}>
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClasses, "pr-11", error && "border-destructive")}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          disabled={disabled}
          aria-label={`${visible ? "Hide" : "Show"} ${label}`}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

const ProfilePage = () => {
  const { user, isLoading, changePassword, fetchUserProfile } = useAuth()

  if (isLoading || !user) return null
    const name = user.username || user.email
    const initials = name
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("")


  const initialPersonalInfo: PersonalInfo = {
    firstName: user?.firstName || "Barry",
    lastName: user?.lastName || "Rogers",
    email: user?.email || "barry@quizzy.app",
  }

  const [personalInfo, setPersonalInfo] = useState(initialPersonalInfo)
  const [personalDraft, setPersonalDraft] = useState(initialPersonalInfo)
  const [personalErrors, setPersonalErrors] = useState<FieldErrors<PersonalInfo>>({})
  const [editingPersonal, setEditingPersonal] = useState(false)

  const [passwordFields, setPasswordFields] = useState(emptyPasswords)
  const [passwordDraft, setPasswordDraft] = useState(emptyPasswords)
  const [passwordErrors, setPasswordErrors] = useState<FieldErrors<PasswordFields>>({})
  const [editingPassword, setEditingPassword] = useState(false)
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false)
  const [avatarError, setAvatarError] = useState("")
  const [avatarSubmitting, setAvatarSubmitting] = useState(false)

  const startEditingPersonal = () => {
    setPersonalDraft(personalInfo)
    setPersonalErrors({})
    setEditingPersonal(true)
  }

  const cancelEditingPersonal = () => {
    setPersonalDraft(personalInfo)
    setPersonalErrors({})
    setEditingPersonal(false)
  }

  const updatePersonalField = (field: keyof PersonalInfo, value: string) => {
    setPersonalDraft((current) => ({ ...current, [field]: value }))
    setPersonalErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handlePersonalSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validatePersonalInfo(personalDraft)
    setPersonalErrors(errors)
    if (Object.keys(errors).length > 0) return

    setPersonalInfo(personalDraft)
    setEditingPersonal(false)
    // TODO: send personalInfo to the update-profile API when it is available.
    try {
      const result = await api.patch("/users", {
        "firstName":personalDraft.firstName,
        "lastName": personalDraft.lastName,
        "email":personalDraft.email
      })
      console.log(result)
    } catch (e) {
      console.log(e)
    }

  }

  const startEditingPassword = () => {
    setPasswordDraft(emptyPasswords)
    setPasswordErrors({})
    setEditingPassword(true)
  }

  const cancelEditingPassword = () => {
    setPasswordDraft(passwordFields)
    setPasswordErrors({})
    setEditingPassword(false)
  }

  const updatePasswordField = (field: keyof PasswordFields, value: string) => {
    setPasswordDraft((current) => ({ ...current, [field]: value }))
    setPasswordErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validatePasswords(passwordDraft)
    setPasswordErrors(errors)
    if (Object.keys(errors).length > 0) return

    setPasswordFields(emptyPasswords)
    setPasswordDraft(emptyPasswords)
    setPasswordErrors({})
    setEditingPassword(false)

    changePassword({
      "currentPassword":passwordDraft.currentPassword,
      "confirmPassword":passwordDraft.confirmPassword,
      "newPassword":passwordDraft.newPassword
    })

  }

  const handleAvatarSubmit = async (value: File | string) => {
    setAvatarError("")
    setAvatarSubmitting(true)
    try {
      const body =
        typeof value === "string"
          ? { avatar: value, avatarFileType: "link" as const }
          : { avatar: await readFileAsDataUrl(value), avatarFileType: "file" as const }
      await api.patch("/users", body)
      await fetchUserProfile()
      setAvatarDialogOpen(false)
    } catch (e) {
      console.log(e)
      setAvatarError("Could not update your avatar. Please try again.")
    } finally {
      setAvatarSubmitting(false)
    }
  }

  return (
    <div className="page dashboard-page">
      <PageHeading
        upper="YOUR SPACE"
        text="Make it feel like you."
        subText="Keep your details fresh and your account secure."
        orientation="center"
      />

      {/* <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2"> */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">

        <div className="col-span-1 lg:row-span-2">
          <Card
          className={cardClasses}
          >
            <CardHeader
            className="flex flex-col items-center text-center"
            >

              {/* avatar with update */}
              <div className="relative h-40 w-40">
                <div className="h-full w-full overflow-hidden rounded-full border-4 border-primary bg-muted flex items-center justify-center text-4xl font-semibold text-muted-foreground">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={`${user.username ?? "User"} avatar`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <Button
                  type="button"
                  size="icon"
                  aria-label="Update avatar"
                  onClick={() => setAvatarDialogOpen(true)}
                  className="absolute bottom-1 right-1 h-10 w-10 rounded-full border-2 border-white p-0"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              {/* username and email */}
              <p>
                <span
                className="text-lg block"
                >{user.username}</span>
                <span
                className="text-muted-foreground text-sm"
                >{user.email}</span>
              </p>
            </CardHeader>

          </Card>
        </div>


        <div className="col-span-1 lg:col-span-3">
          <Card className={cardClasses}>
            <CardHeader className="border-b pb-4">
              <div className="flex items-center gap-2">
                <UserRound className="size-5 text-primary" />
                <CardTitle className="text-lg">User Personal Information</CardTitle>
              </div>
              <CardDescription>Manage the details other players see.</CardDescription>
              {!editingPersonal && (
                <CardAction>
                  <Button 
                  type="button" variant="link" size="sm" onClick={startEditingPersonal}>
                    <Pencil className="size-4" />
                    Edit
                  </Button>
                </CardAction>
              )}
            </CardHeader>

            <form onSubmit={handlePersonalSubmit} noValidate className="flex flex-1 flex-col">
              <CardContent className="flex flex-1 flex-col gap-4 pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="firstName"
                    label="First Name"
                    value={personalDraft.firstName}
                    readOnly={!editingPersonal}
                    autoComplete="given-name"
                    error={personalErrors.firstName}
                    onChange={(value) => updatePersonalField("firstName", value)}
                  />
                  <TextField
                    id="lastName"
                    label="Last Name"
                    value={personalDraft.lastName}
                    readOnly={!editingPersonal}
                    autoComplete="family-name"
                    error={personalErrors.lastName}
                    onChange={(value) => updatePersonalField("lastName", value)}
                  />
                </div>
                <TextField
                  id="email"
                  label="Email"
                  type="email"
                  value={personalDraft.email}
                  readOnly={!editingPersonal}
                  autoComplete="email"
                  error={personalErrors.email}
                  onChange={(value) => updatePersonalField("email", value)}
                />
              </CardContent>

              {editingPersonal && (
                <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button type="button" variant="ghost" onClick={cancelEditingPersonal}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Changes</Button>
                </CardFooter>
              )}
            </form>
          </Card>
        </div>
        <div className="col-span-1 lg:col-span-3">
          <Card className={cardClasses}>
            <CardHeader className="border-b pb-4">
              <div className="flex items-center gap-2">
                <LockKeyhole className="size-5 text-primary" />
                <CardTitle className="text-lg">Change Password</CardTitle>
              </div>
              <CardDescription>Keep your account secure with a strong password.</CardDescription>
              {!editingPassword && (
                <CardAction>
                  <Button type="button" variant="link" size="sm" onClick={startEditingPassword}>
                    <Pencil className="size-4" />
                    Edit
                  </Button>
                </CardAction>
              )}
            </CardHeader>

            <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-1 flex-col">
              <CardContent className="flex flex-1 flex-col gap-4 pt-4">
                <PasswordField
                  id="currentPassword"
                  label="Current Password"
                  value={passwordDraft.currentPassword}
                  disabled={!editingPassword}
                  autoComplete="current-password"
                  error={passwordErrors.currentPassword}
                  onChange={(value) => updatePasswordField("currentPassword", value)}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <PasswordField
                    id="newPassword"
                    label="New Password"
                    value={passwordDraft.newPassword}
                    disabled={!editingPassword}
                    autoComplete="new-password"
                    error={passwordErrors.newPassword}
                    onChange={(value) => updatePasswordField("newPassword", value)}
                  />
                  <PasswordField
                    id="confirmPassword"
                    label="Confirm Password"
                    value={passwordDraft.confirmPassword}
                    disabled={!editingPassword}
                    autoComplete="new-password"
                    error={passwordErrors.confirmPassword}
                    onChange={(value) => updatePasswordField("confirmPassword", value)}
                  />
                </div>
              </CardContent>

              {editingPassword && (
                <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button type="button" variant="ghost" onClick={cancelEditingPassword}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Changes</Button>
                </CardFooter>
              )}
            </form>
          </Card>
        </div>
        </div>

        <UpdateUserAvatarDialog
          open={avatarDialogOpen}
          onOpenChange={(open) => {
            setAvatarDialogOpen(open)
            if (!open) setAvatarError("")
          }}
          onSubmit={handleAvatarSubmit}
          submitError={avatarError}
          isSubmitting={avatarSubmitting}
        />
    </div>
  )
}

export default ProfilePage
