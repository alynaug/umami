import { redirect } from 'next/navigation';

async function WorkspacePage({
  params,
}: {
  params: Promise<{ w: string }>;
}) {
  const { w } = await params;
  redirect(`/${w}/recipes`);
}

export default WorkspacePage;
