import Store from './Store'
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  return <Store initial={new URLSearchParams(await searchParams).toString()} />
}
