import NotFound from "@/app/not-found";
import EventsDetails from "@/components/events/EventsDetails";
import { getEventBySlug } from "@/lib/events";

const EventDetailsPage = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return <NotFound />;
  }

  return (
    <section className=" min-h-[70vh] flex justify-center items-center">
      <EventsDetails event={event} />
    </section>
  );
};

export default EventDetailsPage;
