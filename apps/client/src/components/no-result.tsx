import Icon, { type IconName } from "./icon"

type NoResultProps = {
  icon?: IconName
  title?: string
  description?: string
}

const NoResult = ({
  icon = "trophy",
  title = "Nothing here yet",
  description = "Check back later once there's something to show.",
}: NoResultProps) => {
  return (
    <section className="border-2 border-b-8 border-ink p-5 rounded-2xl bg-card text-card-foreground w-full h-full flex flex-col justify-center">
      <div className="flex flex-col items-center gap-3 py-7 text-center">
        <span className="avatar bg-(--lavender) text-(--primary-dark)">
          <Icon name={icon} size={18} />
        </span>
        <p className="font-heading text-lg">{title}</p>
        <p className="max-w-60 text-sm font-semibold text-muted-foreground">
          {description}
        </p>
      </div>
    </section>
  )
}

export default NoResult
