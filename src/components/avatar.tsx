import { cn } from "@/lib/utils";

export interface AvatarUser {
  id?: string | number;
  name?: string;
  email?: string;
  avatarColor?: string;
  role?: string;
}

const DEFAULT_COLORS = [
  "#2563EB", // Blue
  "#16A34A", // Green
  "#9333EA", // Purple
  "#EA580C", // Orange
  "#0D9488", // Teal
  "#E11D48", // Rose
  "#4F46E5", // Indigo
];

function getColorForString(str: string = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % DEFAULT_COLORS.length;
  return DEFAULT_COLORS[index];
}

export function Avatar({
  user,
  name,
  size = 32,
  className,
}: {
  user?: AvatarUser;
  name?: string;
  size?: number;
  className?: string;
}) {
  const displayName = user?.name || name || user?.email || "User";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

  const bgColor = user?.avatarColor || getColorForString(displayName);

  return (
    <span
      className={cn(
        "inline-grid place-items-center rounded-full font-medium text-white select-none shrink-0",
        className
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: bgColor,
        fontSize: Math.max(10, Math.round(size * 0.38)),
      }}
      title={displayName}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({
  users = [],
  max = 4,
  size = 26,
}: {
  users?: (AvatarUser | string)[];
  max?: number;
  size?: number;
}) {
  if (!users || users.length === 0) return null;

  const shown = users.slice(0, max);
  const rest = users.length - shown.length;

  return (
    <div className="flex -space-x-2 overflow-hidden py-0.5 px-0.5">
      {shown.map((u, i) => {
        const userObj = typeof u === "string" ? { name: u, id: i } : u;
        return (
          <span key={userObj.id || i} className="ring-2 ring-card rounded-full inline-flex">
            <Avatar user={userObj} size={size} />
          </span>
        );
      })}
      {rest > 0 && (
        <span
          className="grid place-items-center rounded-full bg-muted text-[10px] font-medium ring-2 ring-card text-foreground select-none shrink-0"
          style={{ width: size, height: size }}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}
