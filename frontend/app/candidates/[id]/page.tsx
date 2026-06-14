type CandidatePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CandidatePage({ params }: CandidatePageProps) {
  const { id } = await params;

  return (
    <section>
      <p className="text-sm font-medium text-muted-foreground">候选人详情</p>
      <h1 className="mt-1 text-2xl font-semibold">候选人 {id}</h1>
      <div className="mt-6 rounded-lg border bg-white p-6 text-sm text-muted-foreground">
        阶段 1 将展示候选人基础信息和证据列表。
      </div>
    </section>
  );
}
