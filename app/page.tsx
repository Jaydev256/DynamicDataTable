import Link from "next/link";

export default function HomePage() {
  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold mb-4">Welcome to Data Table Manager</h1>
      <div className="flex flex-col gap-2">
        <Link href="/table" className="text-blue-600 underline">Go to Table Page</Link>
        <Link href="/settings" className="text-blue-600 underline">Go to Settings</Link>
      </div>
    </main>
  );
}
