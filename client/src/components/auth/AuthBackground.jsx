export default function AuthBackground() {
  const waves = Array.from({ length: 20 }, (_, index) => {
    const startY = 490 + index * 10;
    const firstControlY = 470 + index * 3;
    const secondControlY = 180 + index * 31;
    const middleY = 350 + index * 25;
    const endY = 580 + index * 17;

    return {
      id: index,
      path: `M -100 ${startY}
             C 180 ${firstControlY},
               400 ${secondControlY},
               680 ${middleY}
             S 1160 ${520 + index * 22},
               1540 ${endY}`,
    };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-canvas"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <g
          fill="none"
          strokeWidth="2.8"
          className="stroke-[#76B4F5] opacity-[0.34] dark:stroke-[#2563eb] dark:opacity-25"
        >
          {waves.map((wave) => (
            <path key={wave.id} d={wave.path} />
          ))}
        </g>
      </svg>
    </div>
  );
}