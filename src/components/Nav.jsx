import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { getNotifications, markAllRead, maybeEmitAmbientEvent } from "../lib/notifications";
import { timeAgo } from "../lib/time";
import {
  Bell,
  LayoutDashboard,
  ShieldCheck,
  Store,
  Sparkles,
  FlaskConical,
  PackagePlus,
  User as UserIcon,
  Settings as SettingsIcon,
  LogOut,
  X,
} from "lucide-react";

const BASE_LINKS = [
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/assistant", label: "Assistant", icon: Sparkles },
  { to: "/simulator", label: "Simulator", icon: FlaskConical },
];

const KIND_DOT = { success: "bg-teal", alert: "bg-red", info: "bg-gold" };

export default function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [toasts, setToasts] = useState([]);
  const seenIds = useRef(new Set());
  const menuRef = useRef(null);
  const bellRef = useRef(null);

  // Poll for new notifications (simulates a real-time feed without a websocket).
  useEffect(() => {
    if (!user) return;
    const initial = getNotifications(user.id);
    seenIds.current = new Set(initial.map((n) => n.id));
    setNotifs(initial);

    const pollId = setInterval(() => {
      const latest = getNotifications(user.id);
      const fresh = latest.filter((n) => !seenIds.current.has(n.id));
      if (fresh.length > 0) {
        fresh.forEach((n) => seenIds.current.add(n.id));
        setToasts((t) => [...t, ...fresh].slice(-3));
        fresh.forEach((n) => {
          setTimeout(() => setToasts((t) => t.filter((x) => x.id !== n.id)), 5500);
        });
      }
      setNotifs(latest);
    }, 3000);

    const ambientId = setInterval(() => {
      if (Math.random() < 0.34) maybeEmitAmbientEvent(user.id);
    }, 20000);

    return () => {
      clearInterval(pollId);
      clearInterval(ambientId);
    };
  }, [user]);

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function openBell() {
    setBellOpen((v) => !v);
    if (user) {
      markAllRead(user.id);
      setNotifs(getNotifications(user.id));
    }
  }

  const unread = user ? notifs.filter((n) => !n.read).length : 0;
  const links = user?.role === "buyer" ? BASE_LINKS : [...BASE_LINKS, { to: "/upload", label: "List Waste", icon: PackagePlus }];
  const isAdmin = user?.role === "admin";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-rule bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="disp text-lg font-bold leading-none text-bone">Re-Mat</span>
            <span className="label flex items-center gap-1 text-[9px] text-teal">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" /> live exchange
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `label flex items-center gap-1.5 rounded-md px-3 py-2 text-[11px] transition-colors ${
                    isActive ? "bg-panel2 text-accent" : "text-bone2 hover:text-bone"
                  }`
                }
              >
                <l.icon size={13} />
                {l.label}
              </NavLink>
            ))}
            {user && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `label flex items-center gap-1.5 rounded-md px-3 py-2 text-[11px] transition-colors ${
                    isActive ? "bg-panel2 text-accent" : "text-bone2 hover:text-bone"
                  }`
                }
              >
                {isAdmin ? <ShieldCheck size={13} /> : <LayoutDashboard size={13} />}
                {isAdmin ? "Admin Panel" : "Dashboard"}
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {user && (
              <div className="relative" ref={bellRef}>
                <button
                  onClick={openBell}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-md border border-rule text-bone2 transition-colors hover:border-accent hover:text-accent"
                >
                  <Bell size={16} />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-ink">
                      {unread}
                    </span>
                  )}
                </button>
                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-lg border border-rule bg-panel shadow-xl">
                    <div className="label border-b border-rule px-4 py-2.5 text-[10px] text-bone2">Activity</div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifs.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-bone2">Nothing yet — activity shows up here.</p>
                      ) : (
                        notifs.slice(0, 8).map((n) => (
                          <div key={n.id} className="border-b border-rule px-4 py-3 last:border-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`h-1.5 w-1.5 rounded-full ${KIND_DOT[n.kind] || "bg-gold"}`} />
                                <span className="text-xs font-semibold text-bone">{n.title}</span>
                              </div>
                              <span className="label shrink-0 text-[9px] text-bone2">{timeAgo(n.createdAt)}</span>
                            </div>
                            <p className="mt-1 pl-3.5 text-xs text-bone2">{n.body}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-md border border-rule px-2 py-1.5 hover:border-accent"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-ink">
                    {user.companyName?.[0]?.toUpperCase() || "U"}
                  </span>
                  <span className="hidden text-xs text-bone sm:inline">{user.companyName}</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-lg border border-rule bg-panel py-1 shadow-xl">
                    <MenuLink to="/dashboard" icon={isAdmin ? ShieldCheck : LayoutDashboard} onClick={() => setMenuOpen(false)}>
                      {isAdmin ? "Admin Panel" : "Dashboard"}
                    </MenuLink>
                    {!isAdmin && (
                      <MenuLink to="/dashboard/profile" icon={UserIcon} onClick={() => setMenuOpen(false)}>
                        Profile
                      </MenuLink>
                    )}
                    <MenuLink to="/dashboard/settings" icon={SettingsIcon} onClick={() => setMenuOpen(false)}>
                      Settings
                    </MenuLink>
                    <button
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                        navigate("/");
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs text-red hover:bg-panel2"
                    >
                      <LogOut size={13} /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="label px-3 py-2 text-[11px] text-bone2 hover:text-bone">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-t border-rule px-5 py-2 md:hidden">
          {[...links, ...(user ? [{ to: "/dashboard", label: isAdmin ? "Admin" : "Dashboard" }] : [])].map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `label whitespace-nowrap rounded px-3 py-1.5 text-[10px] ${
                  isActive ? "bg-panel2 text-accent" : "text-bone2"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {!user && (
            <NavLink to="/login" className="label whitespace-nowrap rounded px-3 py-1.5 text-[10px] text-bone2">
              Log in
            </NavLink>
          )}
        </nav>
      </header>

      {/* Real-time toast stack */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto animate-[toast-in_0.25s_ease-out] rounded-lg border border-rule bg-panel p-3 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${KIND_DOT[t.kind] || "bg-gold"}`} />
                <span className="text-xs font-semibold text-bone">{t.title}</span>
              </div>
              <button
                onClick={() => setToasts((ts) => ts.filter((x) => x.id !== t.id))}
                className="text-bone2 hover:text-bone"
                aria-label="Dismiss"
              >
                <X size={12} />
              </button>
            </div>
            <p className="mt-1 pl-3.5 text-xs text-bone2">{t.body}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function MenuLink({ to, children, onClick, icon: Icon }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-2 px-4 py-2 text-xs text-bone hover:bg-panel2">
      {Icon && <Icon size={13} />} {children}
    </Link>
  );
}
