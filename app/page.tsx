import { PulseWorkspace } from "@/components/PulseWorkspace";
import { getFeedPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getFeedPayload("user-tech-markets");
  return <PulseWorkspace initialData={initialData} />;
}
