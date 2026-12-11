import Modal from "@/app/shows/Modal";
import { getShow, ShowDetails } from "@/app/shows/ShowDetails";
import ShowNotFound from "@/app/shows/ShowNotFound";

export default async function ShowModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const show = await getShow(id);

  return (
    <Modal>
      {show ? <ShowDetails show={show} /> : <ShowNotFound />}
    </Modal>
  );
}
