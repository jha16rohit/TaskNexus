import { Link } from 'react-router-dom'
import { Compass, LockKeyhole, type LucideIcon } from 'lucide-react'

const primaryLinkClasses =
  'inline-flex min-h-11 items-center justify-center rounded-control bg-accent px-4 text-body font-medium text-on-accent transition-[background-color] duration-150 hover:bg-accent-hover motion-reduce:transition-none'
const secondaryLinkClasses =
  'inline-flex min-h-11 items-center justify-center rounded-control border border-control bg-surface px-4 text-body font-medium text-ink transition-[color,background-color,border-color] duration-150 hover:border-control-hover hover:bg-surface-subtle motion-reduce:transition-none'

function StatusPage({
  code,
  title,
  description,
  icon: Icon,
}: {
  code: string
  title: string
  description: string
  icon: LucideIcon
}) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-start py-6 sm:py-12">
      <p className="text-caption font-semibold tracking-[0.14em] text-accent uppercase">
        Error {code}
      </p>
      <span
        aria-hidden="true"
        className="mt-5 flex size-14 items-center justify-center rounded-feature border border-border bg-surface text-accent"
      >
        <Icon className="size-6" />
      </span>
      <h1 className="mt-5 text-title font-semibold tracking-tight text-ink sm:text-title-lg">
        {title}
      </h1>
      <p className="mt-3 text-body-lg text-muted">{description}</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/overview" className={primaryLinkClasses}>
          Back to overview
        </Link>
        <Link to="/projects" className={secondaryLinkClasses}>
          Open projects
        </Link>
      </div>
    </section>
  )
}

export function ForbiddenPage() {
  return (
    <StatusPage
      code="403"
      icon={LockKeyhole}
      title="You don't have access to this area"
      description="This workspace or project view is restricted for the current role. Return to the overview or choose another workspace area."
    />
  )
}

export function NotFoundPage() {
  return (
    <StatusPage
      code="404"
      icon={Compass}
      title="We couldn't find that page"
      description="The address may be incorrect, or the page may have moved. Use the navigation or search overlay to get back on track."
    />
  )
}
