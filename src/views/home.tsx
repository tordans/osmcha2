import { Heading } from '../components/ui/heading.tsx'
import { ArrowLeftIcon } from '../components/ui/icons.ts'
import { Link } from '../components/ui/link.tsx'
import { Text } from '../components/ui/text.tsx'
import { appVersionLabel, donateUrl, githubContributingUrl } from '../config/constants.ts'
import { RouterLink } from '../routing/RouterLink.tsx'

const footerLinkClassName =
  'inline-flex min-h-11 items-center text-base/6 text-zinc-500 underline decoration-zinc-950/20 sm:text-sm/6 hover-fine:decoration-zinc-950/50 active:opacity-60'

export function Home() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col px-[max(1.5rem,env(safe-area-inset-left))] pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <div className="flex items-center gap-3">
          <ArrowLeftIcon
            className="hidden size-8 shrink-0 text-zinc-400 min-[56rem]:block"
            aria-hidden
          />
          <Heading className="text-center">Select a changeset</Heading>
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-center gap-x-3">
        <Text>{appVersionLabel}</Text>
        {/* Keeps the list's filters, like the help hotkey. */}
        <RouterLink to="/about" search={(prev) => prev} className={footerLinkClassName}>
          Guide
        </RouterLink>
        <Link
          href={githubContributingUrl}
          target="_blank"
          rel="noreferrer"
          className={footerLinkClassName}
        >
          GitHub
        </Link>
        <Link href={donateUrl} target="_blank" rel="noreferrer" className={footerLinkClassName}>
          Donate
        </Link>
      </footer>
    </div>
  )
}
