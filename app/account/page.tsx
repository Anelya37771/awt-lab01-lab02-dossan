import { verifySession } from "@/lib/dal";
import { logout, logoutAll } from "./actions";

export default async function AccountPage() {
  const user = await verifySession();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Account</h1>
      <p className="mt-2">
        {user.email} · role: {user.role}
      </p>
      <div className="mt-4 flex gap-2">
        <form action={logout}>
          <button className="rounded border px-3 py-1">Log out</button>
        </form>
        <form action={logoutAll}>
          <button className="rounded border px-3 py-1">Log out on all devices</button>
        </form>
      </div>
    </main>
  );
}
