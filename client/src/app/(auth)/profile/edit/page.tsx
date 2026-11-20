"use client";

import { IdCard, IdCardIcon, Key, Lock, User2, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import type { Variants } from "framer-motion";
import axiosInstance from "@/services/axios";

import Cookie from "js-cookie";
import { toasty } from "@/components/ToastProvider";

import { useUserStore } from "@/store/user";

import { useRouter } from "next/navigation";
import LoadingPage from "@/app/loading";

const ProfileUpdatePage = () => {
  const [updateData, setUpdateData] = useState<{
    moodleID: string;
    password: string;
    currentPassword: string;
    name: string;
    department: string;
    division: string;
    year: string;
  }>({
    moodleID: "",
    password: "",
    currentPassword: "",
    name: "",
    department: "",
    division: "",
    year: "",
  });

  const departments = ["DS", "AIML", "IT", "COMP", "CIVIL", "MECH"];
  const divisions = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"];
  const years = ["FE", "SE", "TE", "BE"];

  const router = useRouter();
  const { isAuth, user, setUser } = useUserStore();

  useEffect(() => {
    if (!user) return;

    setUpdateData({
      department: user.department,
      division: user.division,
      moodleID: user.moodleID,
      name: user.name,
      year: user.year,
      password: "",
      currentPassword: "",
    });
  }, [user]);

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

  const handleUpdate = async () => {
    try {
      const { data } = await axiosInstance.patch("/auth/update", updateData, { withCredentials: true });

      router.push("/profile");

      setUser(data.user);

      toasty("profile updated successfully");
    } catch (error: any) {
      console.log(error.message || error);
      if (error.message?.response?.data?.errors?.length > 0) {
        return error.response.data.errors.map((err: { path: string; message: string }) =>
          toasty(`${err.path}, ${err.message}`),
        );
      }

      toasty(error.response?.data?.message || "Failed to update profile");
    }
  };

  if (!isAuth || !user) {
    return <LoadingPage />;
  }

  return (
    <section className="min-h-screen flex items-center justify-center px-6 text-neutral-900 dark:text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-3xl flex flex-col gap-10"
      >
        {/* Heading */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold uppercase text-neutral-900 dark:text-white">Update Profile</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">Keep your academic details up to date.</p>
        </div>

        {/* Basic Info */}
        <div className="flex flex-col gap-8">
          <motion.div
            custom={1}
            variants={fieldVariants}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-4 border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] pb-1 transition-colors"
          >
            <User2 className="shrink-0 text-neutral-500 dark:text-neutral-400" />

            <input
              className="flex-1 border-0 bg-transparent outline-none uppercase text-lg cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
              placeholder="Full Name"
              value={updateData.name}
              onChange={(e) =>
                setUpdateData((p) => ({
                  ...p,
                  name: e.target.value,
                }))
              }
            />
          </motion.div>
        </div>

        {/* Academic Selects */}
        <motion.div
          custom={2}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap gap-6"
        >
          <div className="flex-1 min-w-[180px] relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
            <select
              className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8 font-mono"
              value={updateData.department}
              onChange={(e) =>
                setUpdateData((p) => ({
                  ...p,
                  department: e.target.value,
                }))
              }
            >
              <option className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400" disabled value="">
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

          <div className="flex-1 min-w-[120px] relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
            <select
              className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8 font-mono"
              value={updateData.division}
              onChange={(e) =>
                setUpdateData((p) => ({
                  ...p,
                  division: e.target.value,
                }))
              }
            >
              <option className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400" disabled value="">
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

          <div className="flex-1 min-w-[120px] relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
            <select
              className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8 font-mono"
              value={updateData.year}
              onChange={(e) =>
                setUpdateData((p) => ({
                  ...p,
                  year: e.target.value,
                }))
              }
            >
              <option className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400" disabled value="">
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
          className="flex items-center gap-4 border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] pb-1 transition-colors"
        >
          <Lock className="shrink-0 text-neutral-500 dark:text-neutral-400" />

          <input
            className="flex-1 border-0 bg-transparent outline-none uppercase text-lg cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono"
            placeholder="New Password"
            type="password"
            value={updateData.password}
            onChange={(e) =>
              setUpdateData((p) => ({
                ...p,
                password: e.target.value,
              }))
            }
          />
        </motion.div>

        {/* Button */}
        <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="visible" className="flex justify-end">
          <motion.button
            whileHover={{ x: 6 }}
            whileTap={{ scale: 0.96 }}
            className="border-b-2 border-black/20 dark:border-white/20 hover:border-[var(--accent)] text-lg uppercase tracking-wide cursor-pointer text-[var(--accent,#E5383B)] pb-0.5 font-display transition-colors"
            onClick={handleUpdate}
          >
            Update Profile
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default ProfileUpdatePage;
