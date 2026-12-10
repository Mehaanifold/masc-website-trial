import type { FilterQuery } from "mongoose";
import { User, type UserDocument } from "../models/user.model";

/**
 * Searches users by name or Moodle ID and ranks prefix and word-start matches first.
 */
export async function findRankedUsers(
  query: string,
  baseFilter: FilterQuery<UserDocument> = {},
  selectFields = "-password",
  limit = 12,
) {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const containsRegex = new RegExp(escapedQuery, "i");
  const lowerQ = query.toLowerCase();

  const filter: FilterQuery<UserDocument> = {
    ...baseFilter,
    $or: [{ name: containsRegex }, { moodleID: containsRegex }],
  };

  const candidates = await User.find(filter)
    .select(selectFields)
    .sort({ name: 1 })
    .limit(30);

  // Rank prefix ("starting with") matches first, then word-start matches, then substring matches
  const scoreMatch = (u: { name: string; moodleID: string }) => {
    const nameLower = (u.name || "").toLowerCase();
    const idLower = (u.moodleID || "").toLowerCase();
    if (nameLower.startsWith(lowerQ) || idLower.startsWith(lowerQ)) return 0;
    if (nameLower.split(/\s+/).some((part) => part.startsWith(lowerQ))) return 1;
    return 2;
  };

  return [...candidates]
    .sort((a, b) => scoreMatch(a) - scoreMatch(b) || a.name.localeCompare(b.name))
    .slice(0, limit);
}
