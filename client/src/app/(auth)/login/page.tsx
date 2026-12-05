"use client";

import { Lock, User2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

import type { Variants } from "framer-motion";
import axiosInstance from "@/services/axios";

import Cookie from "js-cookie";
import { toasty } from "@/components/ToastProvider";

import { useRouter } from "next/navigation";

import { useUserStore } from "@/store/user";

import { useSearchParams } from "next/navigation";
import { useLoadingStore } from "@/store/loading";

const LoginPage = () => {
  const [loginData, setLoginData] = useState<{ moodleID: string; password: string }>({
    moodleID: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const { loading, setLoading } = useLoadingStore();

  const { setUser, setAuth } = useUserStore();

  const router = useRouter();
  const redirectTo = useSearchParams().get("redirect");

  const fieldVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.15,
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      },
    }),
  };

  const handleLogin = async () => {
    try {
      setLoading(true);
      const { moodleID, password } = loginData;

      if (!moodleID || !password) return toasty("an incomplete form cant be submitted");

      const { data } = await axiosInstance.post("/auth/login", loginData, { withCredentials: true });

      Cookie.set("jwt", data.token, { expires: 1, sameSite: "lax" });

      setUser(data.userExist);
      setAuth(true);

      const target =
        redirectTo && redirectTo !== "/" && redirectTo !== "/login" ? redirectTo : "/profile";
      return router.push(target);
    } catch (error: any) {
      if (error?.response?.data?.errors?.length > 0) {
        return error.response.data.errors.map((err: { path: string; message: string }) =>
          toasty(`${err.path}, ${err.message}`),
        );
      }
      toasty(error?.response?.data?.message || "Login Failed");
      setAuth(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className=" min-h-screen flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-2xl flex flex-col gap-10"
      >
        {/* Heading */}
        <div>
          <h1 className="text-2xl md:text-4xl font-display font-bold uppercase tracking-tight text-neutral-900 dark:text-white">
            Login At MASC
          </h1>
          <p className="mt-2 text-xs md:text-sm font-body text-neutral-600 dark:text-neutral-400">
            Continue with your Moodle credentials.
          </p>
        </div>

        {/* Moodle ID */}
        <motion.div
          custom={0}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-4 border-b border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1.5"
        >
          <User2 className="shrink-0 text-neutral-500 dark:text-neutral-400" />

          <input
            className="flex-1 bg-transparent outline-none uppercase text-base sm:text-lg cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
            placeholder="Moodle ID"
            type="text"
            value={loginData.moodleID}
            onChange={(e) =>
              setLoginData((p) => ({
                ...p,
                moodleID: e.target.value.toLowerCase(),
              }))
            }
          />
        </motion.div>

        {/* Password */}
        <motion.div
          custom={1}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-4 border-b border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1.5"
        >
          <Lock className="shrink-0 text-neutral-500 dark:text-neutral-400" />

          <input
            className="flex-1 bg-transparent outline-none text-base sm:text-lg cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            value={loginData.password}
            onChange={(e) =>
              setLoginData((p) => ({
                ...p,
                password: e.target.value,
              }))
            }
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password (New Moon)" : "Show password (Full Moon)"}
            className="cursor-target shrink-0 p-1 text-neutral-500 dark:text-neutral-400 hover:text-[var(--accent)] transition-colors"
          >
            {showPassword ? (
              /* Full Moon: password visible */
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="8" fill="currentColor" />
                <circle cx="9.5" cy="9.5" r="1.2" fill="var(--background)" opacity="0.25" />
                <circle cx="14.5" cy="13.5" r="1.6" fill="var(--background)" opacity="0.2" />
              </svg>
            ) : (
              /* New Moon: password hidden */
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="12" r="5.5" fill="currentColor" opacity="0.12" />
              </svg>
            )}
          </button>
        </motion.div>

        {/* Button */}
        <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="visible" className="flex justify-between items-center pt-2">
          <span
            className="underline underline-offset-4 text-xs sm:text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-white cursor-target font-body transition-colors"
            onClick={() => toasty("No worries! Club Members can set new password for you")}
          >
            Forgot Password?
          </span>

          <motion.button
            disabled={loading}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300 }}
            className={`border border-black/20 dark:border-white/20 hover:border-[var(--accent-hover)] hover:shadow-[var(--btn-glow)] px-6 py-2.5 text-xs sm:text-sm uppercase font-display tracking-wider cursor-target transition-all rounded-sm ${
              loading
                ? "opacity-50 cursor-not-allowed text-neutral-400"
                : "text-neutral-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/5"
            }`}
            onClick={handleLogin}
          >
            {loading ? "Logging In..." : "Login →"}
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default LoginPage;
