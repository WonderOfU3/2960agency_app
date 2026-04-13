import { requireAdmin } from '@/lib/guard';
import { db } from '@2960/db';
import { users, reports } from '@2960/db';
import { eq } from 'drizzle-orm';

export default async function AdminDashboard() {
  await requireAdmin();

  const allUsers = await db.select().from(users);
  const pendingReports = await db
    .select()
    .from(reports)
    .where(eq(reports.status, 'pending'));

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">2960 Agency Admin</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-neutral-600 mb-2">Total Users</h2>
            <p className="text-3xl font-bold text-amber-600">{allUsers.length}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-neutral-600 mb-2">Pending Reports</h2>
            <p className="text-3xl font-bold text-error-DEFAULT">{pendingReports.length}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-neutral-600 mb-2">Active Collabs</h2>
            <p className="text-3xl font-bold text-success-DEFAULT">0</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Links</h2>
          <ul className="space-y-2">
            <li>
              <a href="/users" className="text-amber-600 hover:underline">
                Manage Users
              </a>
            </li>
            <li>
              <a href="/moderation" className="text-amber-600 hover:underline">
                Moderation Queue
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
