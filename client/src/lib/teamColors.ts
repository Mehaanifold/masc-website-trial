export const TEAM_COLOR_MAP: Record<string, string> = {
  founders: "#E8B84B",
  core: "#58A6FF",
  research: "#4FB59A",
  development: "#86B4E6",
  management: "#8B7BD8",
  documentation: "#A8BF6A",
  media: "#E85D9E",
  design: "#B98BD6",
  publicity: "#F0A27B",
};

export const DEFAULT_TEAM_NAMES = Object.keys(TEAM_COLOR_MAP);

export function getTeamColor(teamKey: string, fallbackColor?: string | null): string {
  const normalized = teamKey.trim().toLowerCase();
  return TEAM_COLOR_MAP[normalized] || fallbackColor || "#58A6FF";
}
