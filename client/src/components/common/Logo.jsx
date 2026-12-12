export default function Logo({ className = "" }) {
  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        width="44"
        height="44"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 3C1 5 2 16 3 27C4 40 10 46 22 42C36 38 46 30 44 21C42 12 23 0 8 3Z"
          fill="#1680E8"
        />

        <rect
          x="16"
          y="17"
          width="13"
          height="13"
          rx="2.5"
          fill="white"
        />

        <rect
          x="20"
          y="14"
          width="5"
          height="4"
          rx="1"
          fill="white"
        />
      </svg>

      <span className="text-[26px] font-bold tracking-[-1px] text-black dark:text-heading">
        Listify
      </span>
    </div>
  );
}