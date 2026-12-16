import Modal from "@/app/shows/Modal";
import {
  getShow,
  normalizeShowId,
  ShowDetails,
} from "@/app/shows/ShowDetails";
import ShowNotFound from "@/app/shows/components/ShowNotFound";

export default async function ShowModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!normalizeShowId(id)) return null;

  const show = await getShow(id);

  return (
    <Modal>
      {show ? <ShowDetails show={show} /> : <ShowNotFound />}
    </Modal>
  );
}
