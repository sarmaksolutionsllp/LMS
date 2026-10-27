
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEO from './SEO';
import PageShell from './components/PageShell';
import { useAuth } from './lib/AuthContext';
import { logoutUser } from './lib/firebaseAuth';
import { useState } from 'react';
import type { UserSession } from './lib/auth';

const EMPTY_SESSION: Partial<UserSession> = {
  schedule: [],
  liveSessions: [],
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const session: Partial<UserSession> = {
    ...EMPTY_SESSION,
    name: user?.displayName || user?.email?.split('@')[0] || 'Learner',
    email: user?.email || '',
    enrolledProgram: 'SARMAK Learning Program',
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logoutUser();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setLoggingOut(false);
    }
  };

  return (
    <PageShell
      title="Learner Dashboard"
      description="Your training schedule, live sessions, and quick navigation across the learning portal."
    >
      <SEO
        title="Learner Dashboard - SARMAK Learning Portal"
        description="Access your training schedule, materials, program progress, and learning resources."
        keywords="SARMAK learner dashboard, training schedule, learning resources"
      />

      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-gold text-sm uppercase tracking-widest">
              Training Dashboard
            </span>
            <h2 className="mt-4 text-4xl font-black">
              Welcome back, {session.name}
            </h2>
            <p className="mt-4 max-w-3xl text-white/70">
              You are enrolled in the {session.enrolledProgram}.
              Below are your ongoing and upcoming sessions.
            </p>
            <p className="mt-2 text-sm text-white/60">
              Signed in as {session.email}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="btn-outline w-full disabled:opacity-50 sm:w-auto"
            >
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>

            <Link
              to="/"
              className="btn-primary inline-flex w-full items-center gap-2 sm:w-auto"
            >
              Back to Home
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/6 bg-white/3 p-6">
            <h3 className="text-2xl font-semibold">Ongoing Sessions</h3>
            <p className="mt-2 text-white/70">
              Sessions happening now or in progress.
            </p>
            <div className="mt-4 space-y-3">
              {session.liveSessions!.filter((s) =>
                /ongoing|in progress|live/i.test(s.status)
              ).length === 0 && (
                <div className="text-white/60">
                  No ongoing sessions at the moment.
                </div>
              )}

              {session.liveSessions!
                .filter((s) =>
                  /ongoing|in progress|live/i.test(s.status)
                )
                .map((s, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg bg-white/5 p-3"
                  >
                    <div>
                      <div className="font-medium">{s.title}</div>
                      <div className="text-sm text-white/70">
                        {s.host} — {s.time}
                      </div>
                    </div>
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-gold"
                    >
                      Join
                    </a>
                  </div>
                ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/6 bg-white/3 p-6">
            <h3 className="text-2xl font-semibold">Upcoming Sessions</h3>
            <p className="mt-2 text-white/70">
              Next scheduled sessions from your course.
            </p>
            <div className="mt-4 space-y-3">
              {session.schedule!.filter((s) =>
                /upcoming|scheduled/i.test(s.status)
              ).length === 0 &&
              session.liveSessions!.filter((s) =>
                /upcoming|scheduled/i.test(s.status)
              ).length === 0 ? (
                <div className="text-white/60">
                  No upcoming sessions scheduled.
                </div>
              ) : (
                [
                  ...session.liveSessions!.filter((s) =>
                    /upcoming|scheduled/i.test(s.status)
                  ),
                  ...session.schedule!.filter((s) =>
                    /upcoming|scheduled/i.test(s.status)
                  ),
                ]
                  .slice(0, 5)
                  .map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-white/5 p-3"
                    >
                      <div>
                        <div className="font-medium">{item.title}</div>
                        <div className="text-sm text-white/70">
                          {item.date} • {item.time}
                        </div>
                      </div>
                      <Link to="/schedule" className="text-gold">
                        View
                      </Link>
                    </div>
                  ))
              )}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
};

export default Dashboard;
