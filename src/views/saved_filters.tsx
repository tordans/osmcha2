import { AccountPage, SecondaryPagesHeader } from '../components/secondary_pages_header.tsx'
import { Button } from '../components/ui/button.tsx'
import { RssIcon, TrashIcon } from '../components/ui/icons.ts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table.tsx'
import { Text } from '../components/ui/text.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import type { AoiFeature } from '../network/aoi.ts'
import { useAllAOIs } from '../query/hooks/useAOI.ts'
import { useDeleteAOI } from '../query/hooks/useAOIMutations.ts'
import { RouterLink } from '../routing/RouterLink.tsx'
import { aoiFeedUrl } from '../utils/aoiFeedUrl.ts'

export function SavedFilters() {
  const { token, user } = useAuth()
  const aoisQuery = useAllAOIs()
  const deleteMutation = useDeleteAOI()

  const removeAOI = (aoiIdToRemove: string) => {
    if (!aoiIdToRemove || !token) return
    deleteMutation.mutate(aoiIdToRemove)
  }

  const aois: AoiFeature[] = aoisQuery.data ?? []

  return (
    <AccountPage>
      <SecondaryPagesHeader title="Saved Filters" avatar={user?.avatar ?? undefined} />
      {token ? (
        <div className="flex flex-col gap-6">
          {aois.length === 0 ? (
            <Text>
              No saved filters yet. Set up a list on the{' '}
              <RouterLink to="/filters" className="underline">
                Filters
              </RouterLink>{' '}
              page and save it there.
            </Text>
          ) : (
            <Table striped>
              <TableHead>
                <TableRow>
                  <TableHeader>Name</TableHeader>
                  <TableHeader>
                    <span className="sr-only">Actions</span>
                  </TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {aois.map((aoi) => (
                  <TableRow key={aoi.id}>
                    {/* Long names wrap so the actions stay on screen on a phone. */}
                    <TableCell className="whitespace-normal">
                      <div className="flex flex-wrap items-center gap-2">
                        <RouterLink
                          to="/filters"
                          search={{ aoi: String(aoi.id) }}
                          className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center rounded-lg px-2 text-sm font-semibold wrap-anywhere text-zinc-950 select-none hover:bg-zinc-950/5 active:bg-zinc-950/5"
                        >
                          {aoi.properties?.name}
                        </RouterLink>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          outline
                          href={aoiFeedUrl(aoi.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-11"
                        >
                          <RssIcon data-slot="icon" />
                          RSS Feed
                        </Button>
                        <Button
                          plain
                          type="button"
                          className="min-h-11"
                          onClick={() => removeAOI(String(aoi.id))}
                        >
                          <TrashIcon data-slot="icon" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      ) : null}
    </AccountPage>
  )
}
