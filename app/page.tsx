import Link from "next/link";

export default async function Page({
  params,
}: {
  params: Promise<{ param: string }>;
}) {
  const { param } = await params;
  return (
    <>
      <h1>hello maguette</h1>

      <button>
        <Link href={"/applications"}>go to application</Link>
      </button>
      <button>
        <Link href={"/applications"}>go to login</Link>
      </button>
    </>
  );
}
