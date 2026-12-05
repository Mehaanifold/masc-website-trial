"use client";

import axiosInstance from "@/services/axios";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

import { useUserStore } from "@/store/user";
import { toasty } from "@/components/ToastProvider";

export type MemberType = {
  _id: string;
  name: string;
  department: string;
  year: string;
  moodleID: string;
  division: string;
  role: string;
};

const ManageMembers = () => {
  const [inputData, setInputData] = useState<{ moodleID: string; role: string }>({ moodleID: "", role: "" });

  const [displayMembers, setDisplayMembers] = useState<MemberType[]>([]);

  const { user } = useUserStore();

  const fetchOrgDetails = async () => {
    try {
      const { data } = await axiosInstance.get("/auth/find-members");
      setDisplayMembers(() => data.members.map((member: string) => member));
    } catch (error: any) {
      toasty(error.response.data.message);
    }
  };

  useEffect(() => {
    fetchOrgDetails();
  }, [user]);

  const updateMember = async () => {
    if (!inputData) return;
    try {
      if (!displayMembers) throw new Error("org has 0 members, contact dev");
      const { data } = await axiosInstance.patch("/auth/update-role", inputData, { withCredentials: true });
      toasty(`${data.user.name} updated`);
      await fetchOrgDetails();
    } catch (error: any) {
      toasty("Failed to update role");
    } finally {
      setInputData({ moodleID: "", role: "" });
    }
  };

  const uploadTeamData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      const text = await file.text();
      const teamData = JSON.parse(text);

      const { data } = await axiosInstance.put("/teams", teamData, { withCredentials: true });
      toasty(data?.message || "Team data uploaded successfully");
    } catch (error: any) {
      toasty(error?.response?.data?.message || error?.message || "Failed to upload team data");
    } finally {
      e.target.value = "";
    }
  };

  return (
    displayMembers && (
      <section className="w-[90vw] min-h-[80vh] mx-auto py-10 mt-15 text-neutral-900 dark:text-white">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Left */}
          <div className="w-full lg:w-[35%] flex flex-col gap-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold uppercase text-neutral-900 dark:text-white">Members</h1>

              <p className="mt-3 text-xs uppercase text-neutral-500 dark:text-neutral-400">Manage organization members</p>
            </div>

            <div className="flex flex-col gap-6">
              <input
                type="text"
                placeholder="Moodle ID"
                value={inputData.moodleID}
                onChange={(e) => setInputData((p) => ({ ...p, moodleID: e.target.value }))}
                className="border-0 border-b-2 border-black/20 dark:border-white/20 focus:border-[var(--accent)] bg-transparent text-neutral-900 dark:text-white placeholder:text-neutral-500 outline-none pb-1 transition-colors"
              />

              {/* Roles Dropdown with Dark Mode support and Chevron */}
              <div className="relative cursor-target group border-b-2 border-black/20 dark:border-white/20 focus-within:border-[var(--accent)] transition-colors pb-1">
                <select
                  className="w-full bg-transparent outline-none uppercase text-base sm:text-lg text-neutral-900 dark:text-white appearance-none cursor-pointer pr-8"
                  value={inputData.role}
                  onChange={(e) =>
                    setInputData((p) => ({
                      ...p,
                      role: e.target.value,
                    }))
                  }
                >
                  <option disabled value="" className="bg-white dark:bg-[#090e1c] text-neutral-500 dark:text-neutral-400">
                    Select Role
                  </option>

                  {["USER", "ORGANIZOR", "ADMIN"].map((role) => (
                    <option key={role} value={role} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                      {role}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 size-5 text-neutral-500 dark:text-neutral-400 pointer-events-none transition-colors group-hover:text-[var(--accent)]" />
              </div>

              <div className="flex gap-8">
                <button
                  onClick={updateMember}
                  className="cursor-target border-b-2 border-black/20 dark:border-white/20 hover:border-[var(--accent)] text-[var(--accent,#E5383B)] hover:opacity-85 transition pb-0.5 font-medium"
                >
                  Update Member
                </button>
                <label className="cursor-target border-b-2 border-black/20 dark:border-white/20 hover:border-[var(--accent)] text-[var(--accent,#E5383B)] hover:opacity-85 transition pb-0.5 font-medium">
                  Upload Team Data
                  <input type="file" accept=".json,application/json" onChange={uploadTeamData} hidden />
                </label>
              </div>

              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-6">
                Members can edit the organization, create events and manage registrations.
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="w-full lg:flex-1 flex flex-col gap-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold uppercase text-neutral-900 dark:text-white">Current Members</h2>

              <p className="mt-2 text-xs uppercase text-neutral-500 dark:text-neutral-400">{displayMembers.length} Members</p>
            </div>

            {displayMembers.length ? (
              <table className="w-full border-collapse uppercase">
                <thead>
                  <tr className="border-y border-black/15 dark:border-white/15 text-left text-xs text-neutral-500 dark:text-neutral-400">
                    <th className="px-4 py-3 font-normal">Name</th>
                    <th className="px-4 py-3 font-normal">Role</th>
                    <th className="px-4 py-3 font-normal">Moodle ID</th>
                  </tr>
                </thead>

                <tbody>
                  {displayMembers.map((member) => (
                    <tr key={member._id} className="cursor-target border-b border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="px-4 py-5 text-neutral-900 dark:text-white">{member.name}</td>
                      <td className="px-4 py-5 text-neutral-900 dark:text-white font-mono text-sm">{member.role}</td>
                      <td className="px-4 py-5 text-neutral-900 dark:text-white font-mono text-sm">{member.moodleID}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="border-t border-black/15 dark:border-white/15 pt-6">
                <span className="text-neutral-500 dark:text-neutral-400">No members added yet.</span>
              </div>
            )}
          </div>
        </div>
      </section>
    )
  );
};

export default ManageMembers;
