import PublicBookingPage from '../page';

export default function UnitPublicBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <PublicBookingPage params={params} />;
}
