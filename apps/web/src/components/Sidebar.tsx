"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clearToken, getCurrentUser, getToken } from "@/lib/auth";
import {
  Clapperboard,
  Compass,
  Heart,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  PlusSquare,
  Search,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const token = getToken();
    setAuthed(!!token);
    setCurrentUser(getCurrentUser());

    const onStorage = () => {
      setAuthed(!!getToken());
      setCurrentUser(getCurrentUser());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [pathname]);

  function handleLogout() {
    clearToken();
    setAuthed(false);
    setCurrentUser(null);
    router.push("/auth/login");
  }

  function handleMouseEnterBars() {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsHovered(true);
  }

  function handleMouseLeaveSidebar() {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
      setShowMoreMenu(false);
    }, 200);
  }

  const isExpanded = isPinned || isHovered;

  const navItems = [
    { label: "Главная", href: "/feed", icon: Home },
    { label: "Поисковый запрос", href: "/search", icon: Search },
    { label: "Интересное", href: "/search", icon: Compass },
    { label: "Reels", href: "/feed", icon: Clapperboard },
    { label: "Сообщения", href: "/feed", icon: MessageCircle },
    {
      label: "Уведомления",
      href: "/feed",
      icon: Heart,
      badge: "1",
    },
    { label: "Создать", href: "/posts/new", icon: PlusSquare },
    { label: "Профиль", href: "/me", icon: UserIcon },
  ];

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        onMouseLeave={handleMouseLeaveSidebar}
        className={`hidden md:flex fixed left-0 top-0 bottom-0 z-50 flex-col justify-between border-r border-neutral-800 bg-black px-3 py-6 select-none transition-all duration-300 ease-in-out ${
          isExpanded
            ? "w-[244px] shadow-2xl shadow-black/80"
            : "w-[72px]"
        }`}
      >
        <div className="space-y-6">
          {/* Top Logo */}
          <div className="px-2 py-3">
            <Link href="/feed" className="block hover:opacity-90 overflow-hidden">
              {isExpanded ? (
                <span className="font-serif italic text-2xl font-bold tracking-tight text-white whitespace-nowrap">
                  Instagram
                </span>
              ) : (
                <span className="font-serif italic text-2xl font-bold text-white">IG</span>
              )}
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`group relative flex items-center gap-4 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-neutral-900 ${
                    isActive ? "font-bold text-white" : "text-neutral-200 hover:text-white"
                  }`}
                >
                  <div className="relative shrink-0">
                    <Icon
                      className={`h-6 w-6 transition-transform group-hover:scale-105 ${
                        isActive ? "stroke-[2.5px]" : "stroke-[1.75px]"
                      }`}
                    />
                    {item.badge && (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff3040] px-1 text-[10px] font-bold text-white shadow">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {/* Section Label (smooth transition on expand) */}
                  <span
                    className={`whitespace-nowrap transition-all duration-200 ${
                      isExpanded
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Three-Stripes ("Еще" / Menu) Button */}
        <div className="relative border-t border-neutral-900 pt-2">
          {showMoreMenu && isExpanded && (
            <div className="absolute bottom-16 left-0 z-50 w-56 rounded-2xl border border-neutral-800 bg-[#1c1c1c] p-2 shadow-2xl backdrop-blur-md">
              <Link
                href="/settings/profile"
                onClick={() => setShowMoreMenu(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
              >
                <Settings className="h-5 w-5" />
                Настройки
              </Link>
              {authed && (
                <button
                  onClick={() => {
                    setShowMoreMenu(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-neutral-800"
                >
                  <LogOut className="h-5 w-5" />
                  Выйти ({currentUser?.username || "Аккаунт"})
                </button>
              )}
            </div>
          )}

          {/* The iconic three stripes (Menu) button */}
          <button
            onMouseEnter={handleMouseEnterBars}
            onClick={() => {
              if (!isExpanded) {
                setIsPinned(true);
              } else {
                setShowMoreMenu(!showMoreMenu);
              }
            }}
            className="flex w-full items-center gap-4 rounded-xl px-3 py-3 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-900 hover:text-white"
          >
            <Menu className="h-6 w-6 shrink-0" />
            <span
              className={`whitespace-nowrap transition-all duration-200 ${
                isExpanded
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden"
              }`}
            >
              Еще
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header with Three Stripes button */}
      <header className="md:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-neutral-800 bg-black px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="p-1 text-white hover:opacity-80"
          >
            <Menu className="h-6 w-6" />
          </button>
          <Link href="/feed" className="text-xl font-serif italic font-bold text-white">
            Instagram
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/posts/new">
            <PlusSquare className="h-6 w-6 text-white" />
          </Link>
          <Link href="/feed">
            <Heart className="h-6 w-6 text-white" />
          </Link>
          <Link href="/search">
            <Search className="h-6 w-6 text-white" />
          </Link>
        </div>
      </header>

      {/* Mobile Drawer (opens on three stripes tap) */}
      {mobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-64 bg-black border-r border-neutral-800 h-full p-4 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                <span className="font-serif italic text-2xl font-bold text-white">Instagram</span>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="text-neutral-400 hover:text-white"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <nav className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileDrawerOpen(false)}
                      className="flex items-center gap-4 rounded-xl px-3 py-3 text-sm font-medium text-white hover:bg-neutral-900"
                    >
                      <Icon className="h-6 w-6" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-neutral-800 pt-4">
              <Link
                href="/settings/profile"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-neutral-300 hover:text-white hover:bg-neutral-900"
              >
                <Settings className="h-5 w-5" />
                Настройки
              </Link>
              {authed && (
                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-500 hover:bg-neutral-900 mt-2"
                >
                  <LogOut className="h-5 w-5" />
                  Выйти
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-neutral-800 bg-black">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`p-2 transition-colors ${
                isActive ? "text-white" : "text-neutral-400 hover:text-white"
              }`}
            >
              <Icon
                className={`h-6 w-6 ${isActive ? "stroke-[2.5px]" : "stroke-[1.75px]"}`}
              />
            </Link>
          );
        })}
        <Link
          href="/me"
          className={`p-2 ${pathname === "/me" ? "text-white" : "text-neutral-400"}`}
        >
          <UserIcon className="h-6 w-6" />
        </Link>
      </nav>
    </>
  );
}
