"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Heart, LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/dashboard", label: "Reports" },
  { href: "/chat", label: "Chat" },
  { href: "/scan", label: "Scan" },
  { href: "/medicines", label: "Medicines" },
  { href: "/appointments", label: "Appointments" },
  { href: "/trends", label: "Trends" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();
  const [showMenu, setShowMenu] = useState(false);
  if (!user) return null;
  const handleLogout = () => { clearAuth(); router.push("/login"); };

  return (
    <header className="border-b border-line bg-white/80 backdrop-blur sticky top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clay text-white">
            <Heart size={15} />
          </div>
          <span className="font-serif text-base font-semibold text-ink">MedAssist AI</span>
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const active = pathname?.startsWith(link.href);
            return (
              <Link key={link.href} href={link.href}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-all ${active ? "bg-clay/10 text-clay" : "text-ink/50 hover:bg-ink/5 hover:text-ink"}`}>
                {link.label}
              </Link>
            );
          })}
          {user.role === "admin" && (
            <Link href="/admin"
              className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-all ${pathname?.startsWith("/admin") ? "bg-clay/10 text-clay" : "text-ink/50 hover:bg-ink/5 hover:text-ink"}`}>
              Admin
            </Link>
          )}
        </nav>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm transition-all hover:border-clay/30">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-clay/10 text-clay">
              <User size={13} />
            </div>
            <span className="max-w-[80px] truncate text-sm font-medium text-ink">{user.name}</span>
            <ChevronDown size={13} className={`text-ink/40 transition-transform ${showMenu ? "rotate-180" : ""}`} />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-line bg-white p-1.5 shadow-xl animate-fade-in">
              <div className="px-3 py-2 border-b border-line mb-1">
                <p className="text-xs font-medium text-ink">{user.name}</p>
                <p className="text-xs text-ink/40 truncate">{user.email}</p>
              </div>
              <button onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50">
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
