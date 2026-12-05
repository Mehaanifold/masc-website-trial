"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { User2, Lock, Mail, GraduationCap, Building2, Users, Search, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export type registerDataType = {
  moodleID: string;
  password: string;
  name: string;
  division: string;
  department: string;
  year: string;
};

import axiosInstance from "@/services/axios";

const departments = ["DS", "AIML", "IT", "COMP", "CIVIL", "MECH"];
const divisions = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"];
const years = ["FE", "SE", "TE", "BE"];

const initialUpdateData: registerDataType = {
  moodleID: "",
  password: "",
  name: "",
  division: "",
  department: "",
  year: "",
};

const fieldVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.3,
    },
  }),
};

const AdminPage = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<registerDataType[]>([]);
  const [updateData, setUpdateData] = useState<registerDataType>(initialUpdateData);

  const updateField = (field: keyof registerDataType, value: string) => {
    setUpdateData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const selectStudent = (student: registerDataType) => {
    setUpdateData({
      moodleID: student.moodleID,
      name: student.name,
      department: student.department,
      division: student.division,
      year: student.year,
      password: "",
    });
    setSearchResults([]);
  };

  const findUser = async () => {
    const trimmed = search.trim();
    if (!trimmed) {
      toast.error("Enter a Moodle ID or student name");
      return;
    }

    const isMoodleId = /^\d{8}$/.test(trimmed);
    if (!isMoodleId && trimmed.length < 2) {
      toast.error("Enter at least 2 characters to search by name");
      return;
    }

    try {
      setLoading(true);
      setSearchResults([]);

      if (isMoodleId) {
        const { data } = await axiosInstance.get(`/auth/find/${trimmed}`, { withCredentials: true });
        selectStudent(data.user);
        toast.success("User found");
      } else {
        const { data } = await axiosInstance.get<{ users?: registerDataType[] }>(
          `/auth/search?q=${encodeURIComponent(trimmed)}`,
          { withCredentials: true },
        );
        const matches = data?.users || [];

        if (matches.length === 0) {
          toast.error("User not found");
          return;
        }

        if (matches.length === 1) {
          selectStudent(matches[0]);
          toast.success("User found");
        } else {
          setSearchResults(matches);
          toast.success(`Found ${matches.length} matching students`);
        }
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err?.response?.data?.message || "User not found");
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async () => {
    try {
      setLoading(true);

      const { data } = await axiosInstance.patch("/auth/update", updateData, { withCredentials: true });

      toast.success(data.message);

      setSearch("");
      setUpdateData(initialUpdateData);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen px-6 py-16 text-neutral-900 dark:text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto flex w-full max-w-4xl flex-col gap-12"
      >
        {/* Header */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-60">MASC / ADMIN / USERS</p>

          <h1 className="mt-2 text-3xl md:text-4xl font-bold uppercase text-neutral-900 dark:text-white">Manage Users</h1>

          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Find a member and update their account information.</p>
        </div>

        {/* Search */}
        <motion.div
          custom={0}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-4"
        >
          <p className="text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400 font-mono">Find User</p>

          <div className="flex items-center gap-4">
            <Search className="shrink-0 text-neutral-500 dark:text-neutral-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  findUser();
                }
              }}
              placeholder="Moodle ID or Student Name"
              className="flex-1 border-0 border-b border-black/20 dark:border-white/20 focus:border-[var(--accent)] bg-transparent py-2 text-lg outline-none cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono transition-colors"
            />

            <motion.button
              type="button"
              onClick={findUser}
              disabled={loading}
              whileHover={{ x: 6 }}
              whileTap={{ scale: 0.96 }}
              transition={{
                type: "spring",
                stiffness: 300,
              }}
              className="border-b border-black/20 dark:border-white/20 hover:border-[var(--accent)] text-sm uppercase tracking-wide cursor-target text-[var(--accent,#E5383B)] disabled:text-gray-400"
            >
              {loading ? "Searching..." : "Find"}
            </motion.button>
          </div>

          {searchResults.length > 0 && (
            <div className="mt-2 rounded-sm border border-black/15 dark:border-white/15 bg-white/90 dark:bg-[#060b19]/95 divide-y divide-black/10 dark:divide-white/10">
              {searchResults.map((student) => (
                <button
                  key={student.moodleID}
                  type="button"
                  onClick={() => {
                    selectStudent(student);
                    toast.success(`Selected ${student.name}`);
                  }}
                  className="cursor-target w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <span className="font-medium text-sm text-neutral-900 dark:text-white">{student.name}</span>
                  <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                    {student.moodleID} · {student.department} · {student.year}-{student.division}
                  </span>
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Divider */}
        <div className="border-t-2 border-black/15 dark:border-white/15" />

        {/* User fields */}
        <div className="flex flex-col gap-7">
          <p className="text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400 font-mono">User Information</p>

          {/* Moodle ID */}
          <motion.div
            custom={1}
            variants={fieldVariants}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-4"
          >
            <GraduationCap className="shrink-0 text-neutral-500 dark:text-neutral-400" />

            <input
              type="text"
              value={updateData.moodleID}
              onChange={(e) => updateField("moodleID", e.target.value)}
              placeholder="Moodle ID"
              className="flex-1 border-0 border-b border-black/20 dark:border-white/20 focus:border-[var(--accent)] bg-transparent py-2 text-lg outline-none cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono transition-colors"
            />
          </motion.div>

          {/* Name */}
          <motion.div
            custom={2}
            variants={fieldVariants}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-4"
          >
            <User2 className="shrink-0 text-neutral-500 dark:text-neutral-400" />

            <input
              type="text"
              value={updateData.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Full Name"
              className="flex-1 border-0 border-b border-black/20 dark:border-white/20 focus:border-[var(--accent)] bg-transparent py-2 text-lg outline-none cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 transition-colors"
            />
          </motion.div>

          {/* Password */}
          <motion.div
            custom={4}
            variants={fieldVariants}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-4"
          >
            <Lock className="shrink-0 text-neutral-500 dark:text-neutral-400" />

            <input
              type="password"
              value={updateData.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="New Password"
              className="flex-1 border-0 border-b border-black/20 dark:border-white/20 focus:border-[var(--accent)] bg-transparent py-2 text-lg outline-none cursor-target text-neutral-900 dark:text-white placeholder:text-neutral-500 font-mono transition-colors"
            />
          </motion.div>

          {/* Select fields */}
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            <motion.div
              custom={5}
              variants={fieldVariants}
              initial="hidden"
              animate="visible"
              className="relative flex items-center gap-3 border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1 group"
            >
              <Building2 className="shrink-0 text-neutral-500 dark:text-neutral-400 group-hover:text-[var(--accent)] transition-colors" size={20} />

              <select
                value={updateData.department}
                onChange={(e) => updateField("department", e.target.value)}
                className="w-full bg-transparent py-2 text-sm uppercase outline-none cursor-pointer text-neutral-900 dark:text-white appearance-none pr-8 font-mono"
              >
                <option value="" disabled className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">Department</option>

                {departments.map((department) => (
                  <option key={department} value={department} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                    {department}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-4 text-neutral-500 dark:text-neutral-400 pointer-events-none group-hover:text-[var(--accent)] transition-colors" />
            </motion.div>

            <motion.div
              custom={6}
              variants={fieldVariants}
              initial="hidden"
              animate="visible"
              className="relative flex items-center gap-3 border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1 group"
            >
              <Users className="shrink-0 text-neutral-500 dark:text-neutral-400 group-hover:text-[var(--accent)] transition-colors" size={20} />

              <select
                value={updateData.division}
                onChange={(e) => updateField("division", e.target.value)}
                className="w-full bg-transparent py-2 text-sm uppercase outline-none cursor-pointer text-neutral-900 dark:text-white appearance-none pr-8 font-mono"
              >
                <option value="" disabled className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">Division</option>

                {divisions.map((division) => (
                  <option key={division} value={division} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                    {division}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-4 text-neutral-500 dark:text-neutral-400 pointer-events-none group-hover:text-[var(--accent)] transition-colors" />
            </motion.div>

            <motion.div
              custom={7}
              variants={fieldVariants}
              initial="hidden"
              animate="visible"
              className="relative flex items-center gap-3 border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1 group"
            >
              <GraduationCap className="shrink-0 text-neutral-500 dark:text-neutral-400 group-hover:text-[var(--accent)] transition-colors" size={20} />

              <select
                value={updateData.year}
                onChange={(e) => updateField("year", e.target.value)}
                className="w-full bg-transparent py-2 text-sm uppercase outline-none cursor-pointer text-neutral-900 dark:text-white appearance-none pr-8 font-mono"
              >
                <option value="" disabled className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">Year</option>

                {years.map((year) => (
                  <option key={year} value={year} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                    {year}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-4 text-neutral-500 dark:text-neutral-400 pointer-events-none group-hover:text-[var(--accent)] transition-colors" />
            </motion.div>
          </div>
        </div>

        {/* Actions */}
        <motion.div
          custom={8}
          variants={fieldVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center justify-between border-t-2 border-black/15 dark:border-white/15 pt-6"
        >
          <motion.button
            type="button"
            onClick={() => {
              setUpdateData(initialUpdateData);
              setSearch("");
              setSearchResults([]);
            }}
            whileHover={{ x: -5 }}
            whileTap={{ scale: 0.96 }}
            className="text-sm uppercase cursor-target text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Clear
          </motion.button>

          <motion.button
            type="button"
            onClick={updateUser}
            disabled={loading}
            whileHover={{ x: 6 }}
            whileTap={{ scale: 0.96 }}
            transition={{
              type: "spring",
              stiffness: 300,
            }}
            className="border-b-2 border-black/20 dark:border-white/20 hover:border-[var(--accent)] text-lg uppercase tracking-wide cursor-target text-[var(--accent,#E5383B)] disabled:text-gray-400 transition-colors pb-0.5 font-display"
          >
            {loading ? "Updating..." : "Update User"}
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default AdminPage;
