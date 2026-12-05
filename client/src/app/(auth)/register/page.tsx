"use client";

import { ChevronDown, IdCard, Lock, User2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import axiosInstance from "@/services/axios";
import Cookie from "js-cookie";
import { toasty } from "@/components/ToastProvider";
import { useRouter } from "next/navigation";
import { useLoadingStore } from "@/store/loading";
import { useUserStore } from "@/store/user";
import Link from "next/link";

const RegisterPage = () => {
  const [registerData, setRegisterData] = useState<{
    moodleID: string;
    password: string;
    name: string;
    department: string;
    division: string;
    year: string;
  }>({
    moodleID: "",
    password: "",
    name: "",
    department: "",
    division: "",
    year: "",
  });

  const departments = ["DS", "AIML", "IT", "COMP", "CIVIL", "MECH"];
  const divisions = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"];
  const years = ["FE", "SE", "TE", "BE"];

  const router = useRouter();
  const { loading, setLoading } = useLoadingStore();
  const { setUser, setAuth } = useUserStore();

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

  const handleRegister = async () => {
    try {
      setLoading(true);
      const { moodleID, password, name, department, division, year } = registerData;

      if (!moodleID || !password || !name || !department || !division || !year)
        return toasty("Incomplete form cannot be submitted");

      const { data } = await axiosInstance.post("/auth/register", registerData, { withCredentials: true });

      Cookie.set("jwt", data.token, { expires: 1, sameSite: "lax" });
      if (data?.user) {
        setUser(data.user);
      }
      setAuth(true);
      router.push("/profile");
    } catch (error: any) {
      if (error?.response?.data?.errors?.length > 0) {
        return error.response.data.errors.map((err: { path: string; message: string }) =>
          toasty(`${err.path}, ${err.message}`)
        );
      }
      toasty(error?.response?.data?.message || "Failed To Register User");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center px-6 py-20 text-white bg-transparent">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-3xl flex flex-col gap-10"
      >
        {/* Heading */}
        <div>
          <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-tight text-neutral-900 dark:text-white">Register at masc</h1>
          <p className="text-xs md:text-sm text-neutral-600 dark:text-neutral-400 mt-2 font-mono">Enter your academic details to continue.</p>
        </div>

        {/* Basic Fields */}
        <div className="flex flex-col gap-8">
          <motion.div
            custom={0}
            variants={fieldVariants}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-4 cursor-target border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1"
          >
            <IdCard className="shrink-0 text-neutral-500 dark:text-neutral-400" />
            <input
              className="flex-1 bg-transparent outline-none uppercase text-lg text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
              placeholder="Moodle ID"
              value={registerData.moodleID}
              onChange={(e) =>
                setRegisterData((p) => ({
                  ...p,
                  moodleID: e.target.value.toLowerCase(),
                }))
              }
            />
          </motion.div>

          <motion.div
            custom={1}
            variants={fieldVariants}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-4 cursor-target border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1"
          >
            <User2 className="shrink-0 text-neutral-500 dark:text-neutral-400" />
            <input
              className="flex-1 bg-transparent outline-none uppercase text-lg text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
              placeholder="Full Name"
              value={registerData.name}
              onChange={(e) =>
                setRegisterData((p) => ({
                  ...p,
                  name: e.target.value,
                }))
              }
            />
          </motion.div>
        </div>

        {/* Academic Dropdowns with Custom Modern Styling */}
        <motion.div
          custom={2}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap gap-6"
        >
          {/* Department Select */}
          <div className="flex-1 min-w-[200px] relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
            <select
              className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8 font-mono"
              value={registerData.department}
              onChange={(e) =>
                setRegisterData((p) => ({
                  ...p,
                  department: e.target.value,
                }))
              }
            >
              <option disabled value="" className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">
                Department
              </option>
              {departments.map((dept) => (
                <option key={dept} value={dept} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                  {dept}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-5 text-neutral-500 dark:text-neutral-400 group-hover:text-[var(--accent)] pointer-events-none transition-colors" />
          </div>

          {/* Division Select */}
          <div className="flex-1 min-w-[130px] relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
            <select
              className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8 font-mono"
              value={registerData.division}
              onChange={(e) =>
                setRegisterData((p) => ({
                  ...p,
                  division: e.target.value,
                }))
              }
            >
              <option disabled value="" className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">
                Division
              </option>
              {divisions.map((div) => (
                <option key={div} value={div} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                  {div}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-5 text-neutral-500 dark:text-neutral-400 group-hover:text-[var(--accent)] pointer-events-none transition-colors" />
          </div>

          {/* Year Select */}
          <div className="flex-1 min-w-[130px] relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
            <select
              className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8 font-mono"
              value={registerData.year}
              onChange={(e) =>
                setRegisterData((p) => ({
                  ...p,
                  year: e.target.value,
                }))
              }
            >
              <option disabled value="" className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">
                Year
              </option>
              {years.map((year) => (
                <option key={year} value={year} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-5 text-neutral-500 dark:text-neutral-400 group-hover:text-[var(--accent)] pointer-events-none transition-colors" />
          </div>
        </motion.div>

        {/* Password */}
        <motion.div
          custom={3}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-4 cursor-target border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1"
        >
          <Lock className="shrink-0 text-neutral-500 dark:text-neutral-400" />
          <input
            className="flex-1 bg-transparent outline-none text-lg text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
            placeholder="Password"
            type="password"
            value={registerData.password}
            onChange={(e) =>
              setRegisterData((p) => ({
                ...p,
                password: e.target.value,
              }))
            }
          />
        </motion.div>

        {/* Submit Button */}
        <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="visible" className="flex justify-between items-center pt-2">
          <Link href={"/login"} className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white underline underline-offset-4 cursor-target font-mono transition-colors">
            Already have an account?
          </Link>

          <motion.button
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300 }}
            className={`border border-black/20 dark:border-white/20 hover:border-[var(--accent-hover)] hover:shadow-[var(--btn-glow)] hover:bg-black/5 dark:hover:bg-white/5 px-6 py-2.5 text-xs sm:text-sm uppercase font-display tracking-wider cursor-target transition-all rounded-sm ${
              loading ? "opacity-50 cursor-not-allowed text-neutral-400" : "text-neutral-900 dark:text-white"
            }`}
            onClick={handleRegister}
            disabled={loading}
          >
            {loading ? "Registering..." : "Submit Details →"}
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default RegisterPage;
