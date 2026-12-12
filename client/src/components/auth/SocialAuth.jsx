import { FaFacebook, FaApple } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

const providers = [
  {
    name: "Facebook",
    icon: FaFacebook,
    color: "#1877F2",
  },
  {
    name: "Google",
    icon: FcGoogle,
  },
  {
    name: "Apple",
    icon: FaApple,
  },
];

export default function SocialAuth() {
  return (
    <div className="flex items-center justify-center gap-7">
      {providers.map(({ name, icon: Icon, color }) => (
        <button
          key={name}
          type="button"
          disabled
          aria-label={`${name} authentication unavailable`}
          title={`${name} authentication is not available`}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-black shadow-[0_1px_6px_rgba(0,0,0,0.03)] disabled:cursor-not-allowed dark:bg-elevated dark:text-heading dark:ring-1 dark:ring-line"
        >
          <Icon size={22} color={color} />
        </button>
      ))}
    </div>
  );
}