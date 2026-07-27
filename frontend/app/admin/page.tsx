"use client";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { adminService } from "@/services/adminService";

export default function AdminPage() {
  const { isAuthenticated, user } = useRequireAuth();

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: adminService.stats,
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: users } = useQuery({
    queryKey: ["admin-users"],
    queryFn: adminService.users,
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: logs } = useQuery({
    queryKey: ["admin-logs"],
    queryFn: () => adminService.logs(50),
    enabled: isAuthenticated && user?.role === "admin",
  });

  if (!isAuthenticated) return null;

  if (user && user.role !== "admin") {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="mx-auto max-w-3xl px-6 py-16 text-center">
          <p className="text-sm text-ink/50">You don&apos;t have access to this page.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="mb-6 font-serif text-2xl font-semibold text-ink">Admin overview</h1>

        <div className="mb-8 grid grid-cols-3 gap-4">
          <Card>
            <p className="text-xs uppercase tracking-wide text-ink/40">Users</p>
            <p className="font-serif text-3xl font-semibold text-ink">{stats?.total_users ?? "–"}</p>
          </Card>
          <Card>
            <p className="text-xs uppercase tracking-wide text-ink/40">Reports</p>
            <p className="font-serif text-3xl font-semibold text-ink">{stats?.total_reports ?? "–"}</p>
          </Card>
          <Card>
            <p className="text-xs uppercase tracking-wide text-ink/40">Chats</p>
            <p className="font-serif text-3xl font-semibold text-ink">{stats?.total_chats ?? "–"}</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="mb-3 font-serif text-lg font-semibold text-ink">Users</h2>
            <Card className="max-h-96 overflow-y-auto !p-0">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-xs uppercase text-ink/40">
                  <tr>
                    <th className="px-4 py-2">Name</th>
                    <th className="px-4 py-2">Email</th>
                    <th className="px-4 py-2">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users?.map((u) => (
                    <tr key={u.id} className="border-b border-line/50">
                      <td className="px-4 py-2">{u.name}</td>
                      <td className="px-4 py-2 text-ink/60">{u.email}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            u.role === "admin" ? "bg-clay/10 text-clay" : "bg-sage/10 text-sage"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-lg font-semibold text-ink">Activity log</h2>
            <Card className="max-h-96 overflow-y-auto !p-0">
              <ul className="divide-y divide-line/50 text-sm">
                {logs?.map((log) => (
                  <li key={log.id} className="flex justify-between px-4 py-2">
                    <span className="text-ink/70">{log.action}</span>
                    <span className="text-xs text-ink/40">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
