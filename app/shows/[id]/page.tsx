import { getShow, ShowDetails } from "@/app/shows/ShowDetails";
import ShowNotFound from "@/app/shows/components/ShowNotFound";

export default async function ShowDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const show = await getShow(id);

  if (!show) return <ShowNotFound />;

  return <ShowDetails show={show} />;
}
