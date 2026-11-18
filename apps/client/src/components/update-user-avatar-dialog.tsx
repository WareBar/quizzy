import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Link2, Upload } from "lucide-react"

import { useAuth } from "../context/auth-context"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import CardDialogs from "./card-dialog"

type AvatarSource = "upload" | "link"

type UpdateUserAvatarDialogProps = {
  open?: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (value: File | string) => void | Promise<void>
  submitError?: string
  isSubmitting?: boolean
}

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif"]
const ALLOWED_IMAGE_PATTERN = /\.(png|jpe?g|gif)$/i

const validateLinkUrl = (value: string): string => {
  const trimmed = value.trim()
  if (!trimmed) return "Image link is required."

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return "Enter a valid image URL."
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return "Only http or https image links are allowed."
  }

  if (!ALLOWED_IMAGE_PATTERN.test(url.pathname)) {
    return "Only PNG, JPEG, or GIF images are allowed."
  }

  return ""
}

const UpdateUserAvatarDialog = ({
  open = false,
  onOpenChange,
  onSubmit,
  submitError,
  isSubmitting = false,
}: UpdateUserAvatarDialogProps) => {
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [source, setSource] = useState<AvatarSource>("upload")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [linkUrl, setLinkUrl] = useState("")
  const [linkPreviewUrl, setLinkPreviewUrl] = useState("")
  const [error, setError] = useState("")

  const name = user?.username || user?.email || "User"
  const initials = name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

  const previewSrc = source === "upload" ? previewUrl : linkPreviewUrl
  const canSubmit = source === "upload" ? Boolean(selectedFile) : Boolean(linkUrl.trim())

  useEffect(() => {
    if (open) return

    setSource("upload")
    setSelectedFile(null)
    setPreviewUrl(null)
    setLinkUrl("")
    setLinkPreviewUrl("")
    setError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }, [open])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleSourceChange = (value: string) => {
    const nextSource = value as AvatarSource
    setSource(nextSource)
    setError("")

    if (nextSource !== "upload") {
      setSelectedFile(null)
      setPreviewUrl(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Only PNG, JPEG, or GIF images are allowed.")
      event.target.value = ""
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image must be 2 MB or smaller.")
      event.target.value = ""
      return
    }

    setError("")
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleLinkChange = (value: string) => {
    setLinkUrl(value)
    setError("")
    setLinkPreviewUrl(value.trim() && !validateLinkUrl(value) ? value.trim() : "")
  }

  const handleLinkBlur = () => {
    if (linkUrl.trim()) setError(validateLinkUrl(linkUrl))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    if (source === "upload") {
      if (!selectedFile) return
      onSubmit(selectedFile)
      return
    }

    const linkError = validateLinkUrl(linkUrl)
    if (linkError) {
      setError(linkError)
      return
    }

    onSubmit(linkUrl.trim())
  }

  return (
    <CardDialogs open={open} onOpenChange={onOpenChange}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className="text-center text-xl font-semibold">Update avatar</p>
          <p className="text-center text-sm text-muted-foreground">
            Pick an image to use as your profile photo.
          </p>
        </div>

        <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-border bg-muted">
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={source === "upload" ? "Selected avatar preview" : "Avatar preview from link"}
              className="size-full object-cover"
            />
          ) : user?.avatar ? (
            <img
              src={user.avatar}
              alt={`Current avatar for ${name}`}
              className="size-full object-cover"
            />
          ) : (
            <span
              role="img"
              aria-label={`Avatar placeholder for ${name}`}
              className="text-4xl font-semibold text-muted-foreground"
            >
              {initials}
            </span>
          )}
        </div>

        <Tabs value={source} onValueChange={handleSourceChange}>
          <TabsList className="w-full">
            <TabsTrigger type="button" value="upload" className="flex-1 gap-2">
              <Upload className="size-4" />
              Upload
            </TabsTrigger>
            <TabsTrigger type="button" value="link" className="flex-1 gap-2">
              <Link2 className="size-4" />
              Use link
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="flex flex-col gap-3">
            <input
              ref={fileInputRef}
              id="avatar-file-input"
              type="file"
              accept="image/*"
              aria-label="Choose a new avatar image"
              className="hidden"
              onChange={handleFileChange}
            />

            <Button
              type="button"
              variant="outline"
              className="h-11 w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              Change Photo
            </Button>
          </TabsContent>

          <TabsContent value="link" className="flex flex-col gap-2">
            <Label htmlFor="avatar-link" className="text-xs font-extrabold uppercase tracking-[0.09em] text-muted-foreground">
              Image link
            </Label>
            <Input
              id="avatar-link"
              type="url"
              placeholder="https://example.com/avatar.png"
              value={linkUrl}
              autoComplete="url"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "avatar-error" : "avatar-link-hint"}
              onChange={(event) => handleLinkChange(event.target.value)}
              onBlur={handleLinkBlur}
              className="h-12 rounded-2xl border-border bg-muted/40 px-4 text-sm font-semibold shadow-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:bg-input/30"
            />
            <p id="avatar-link-hint" className="text-xs text-muted-foreground">
              PNG, JPEG, or GIF only. Videos and other file types are not allowed.
            </p>
          </TabsContent>
        </Tabs>

        {(error || submitError) && (
          <p id="avatar-error" role="alert" className="text-sm font-medium text-destructive">
            {error || submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" disabled={isSubmitting} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={!canSubmit || isSubmitting}>
            {isSubmitting ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </CardDialogs>
  )
}

export default UpdateUserAvatarDialog
