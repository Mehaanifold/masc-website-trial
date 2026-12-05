"use client";

import { useRouter } from "next/navigation";

import { useUserStore } from "@/store/user";
import LoadingPage from "@/app/loading";
import Link from "next/link";

import Cookies from "js-cookie";
import { useEffect } from "react";

const ProfilePage = () => {
  const { user, setUser, setAuth, getUser } = useUserStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      getUser().then(() => {
        if (!useUserStore.getState().isAuth && !useUserStore.getState().user) {
          router.push("/login?redirect=/profile");
        }
      });
    }
  }, [user, getUser, router]);

  if (!user) {
    return <LoadingPage />;
  }

  const handleLogout = async () => {
    Cookies.remove("jwt");
    if (typeof window !== "undefined") {
      localStorage.removeItem("masc-sample-user");
    }
    setUser(null);
    setAuth(false);
    router.push("/");
  };

  return (
    <section className="min-h-screen w-full px-6 py-16 text-neutral-900 dark:text-white">
      <div className="border-b-2 border-black/15 dark:border-white/15 pb-8">
        <h1 className="text-3xl font-black uppercase text-neutral-900 dark:text-white">{user.name}</h1>

        <p className="text-lg opacity-60 text-neutral-600 dark:text-neutral-400">{user.moodleID}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-10 py-10">
        <div className="space-y-3">
          <p className="text-xs uppercase text-neutral-500">Department</p>
          <h2 className="text-2xl text-neutral-900 dark:text-white">{user.department}</h2>

          <p className="text-xs uppercase text-neutral-500 pt-4">Year</p>
          <h2 className="text-2xl text-neutral-900 dark:text-white">{user.year}</h2>

          <p className="text-xs uppercase text-neutral-500 pt-4">Division</p>
          <h2 className="text-2xl text-neutral-900 dark:text-white">{user.division}</h2>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs uppercase text-neutral-500">Joined</p>
            <h2 className="text-xl md:text-4xl mt-2 text-neutral-900 dark:text-white">
              {new Date(user.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "2-digit",
              })}
            </h2>
          </div>
          <div className="hidden md:flex flex-col mt-5">
            <p className="text-xs uppercase text-neutral-500">Last Updated</p>
            <h2 className="text-xl md:text-4xl mt-2 text-neutral-900 dark:text-white">
              {new Date(user.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "2-digit",
              })}
            </h2>
          </div>
        </div>

        <div className="md:text-right flex flex-col gap-2 justify-start items-end">
          <Link href="/profile/edit" className="cursor-target underline underline-offset-4 text-neutral-700 dark:text-neutral-300 hover:text-[var(--accent)] transition-colors">
            Update Profile
          </Link>
          {["ORGANIZOR", "ADMIN"].includes(user.role) && (
            <Link className="cursor-target underline underline-offset-4 text-neutral-700 dark:text-neutral-300 hover:text-[var(--accent)] transition-colors" href="/admin/nav">
              Admin Navigation
            </Link>
          )}
          <button onClick={handleLogout} className="cursor-target underline underline-offset-4 text-red-500 dark:text-red-400">
            Log Out
          </button>
        </div>
      </div>

      <div className="border-t-2 border-black/15 dark:border-white/15 pt-10">
        <h2 className="text-3xl mb-8 text-neutral-900 dark:text-white">Liked Blogs ({(user.likedBlogs || []).length})</h2>

        <div className="space-y-4">
          {(user.likedBlogs || []).length === 0 ? (
            <p className="text-neutral-500">No Blogs Liked.</p>
          ) : (
            (user.likedBlogs || []).map((blog, i) => (
              <div
                key={blog._id}
                onClick={() => router.push(`/blogs/${blog.slug}`)}
                className="flex gap-6 border-b-2 border-black/15 dark:border-white/15 pb-3 cursor-target cursor-pointer group"
              >
                <span className="opacity-40">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-xl group-hover:text-[var(--accent)] transition-colors">
                  {blog.title}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="border-t-2 border-black/15 dark:border-white/15 pt-10">
        <h2 className="text-3xl mb-8 text-neutral-900 dark:text-white">Events ({(user.registeredEvents || []).length})</h2>

        <div className="space-y-4">
          {(user.registeredEvents || []).length === 0 ? (
            <p className="text-neutral-500">No registrations.</p>
          ) : (
            (user.registeredEvents || []).map((event, i) => (
              <div
                key={event._id}
                onClick={() => router.push(`/events/${event.slug}`)}
                className="flex gap-6 border-b-2 border-black/15 dark:border-white/15 pb-3 cursor-target cursor-pointer group"
              >
                <span className="opacity-40">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-xl group-hover:text-[var(--accent)] transition-colors">
                  {event.title}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default ProfilePage;
