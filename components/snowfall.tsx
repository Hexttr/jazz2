const FLAKES = [
  { left: "6%", size: 3, opacity: 0.85, duration: "16s", delay: "-2s", drift: "18px", star: false },
  { left: "14%", size: 8, opacity: 0.75, duration: "19s", delay: "-8s", drift: "-26px", star: true },
  { left: "22%", size: 2, opacity: 0.6, duration: "13s", delay: "-4s", drift: "12px", star: false },
  { left: "31%", size: 5, opacity: 0.55, duration: "22s", delay: "-11s", drift: "30px", star: true },
  { left: "39%", size: 3, opacity: 0.8, duration: "15s", delay: "-6s", drift: "-14px", star: false },
  { left: "48%", size: 10, opacity: 0.45, duration: "24s", delay: "-3s", drift: "22px", star: true },
  { left: "57%", size: 2, opacity: 0.7, duration: "12s", delay: "-9s", drift: "-10px", star: false },
  { left: "64%", size: 6, opacity: 0.6, duration: "18s", delay: "-1s", drift: "28px", star: true },
  { left: "73%", size: 3, opacity: 0.8, duration: "17s", delay: "-13s", drift: "-20px", star: false },
  { left: "81%", size: 4, opacity: 0.5, duration: "21s", delay: "-7s", drift: "16px", star: false },
  { left: "89%", size: 9, opacity: 0.4, duration: "26s", delay: "-15s", drift: "-32px", star: true },
  { left: "96%", size: 2, opacity: 0.75, duration: "14s", delay: "-5s", drift: "10px", star: false },
  { left: "11%", size: 4, opacity: 0.45, duration: "20s", delay: "-17s", drift: "24px", star: false },
  { left: "27%", size: 2, opacity: 0.65, duration: "11s", delay: "-10s", drift: "-8px", star: false },
  { left: "44%", size: 7, opacity: 0.35, duration: "23s", delay: "-12s", drift: "18px", star: true },
  { left: "68%", size: 3, opacity: 0.55, duration: "16s", delay: "-18s", drift: "-16px", star: false },
  { left: "84%", size: 5, opacity: 0.4, duration: "19s", delay: "-4s", drift: "20px", star: false },
  { left: "52%", size: 2, opacity: 0.7, duration: "13s", delay: "-14s", drift: "8px", star: false },
] as const

export function Snowfall() {
  return (
    <div className="snow-field" aria-hidden>
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className={flake.star ? "snow-flake star" : "snow-flake"}
          style={{
            ["--left" as string]: flake.left,
            ["--size" as string]: `${flake.size}px`,
            ["--opacity" as string]: flake.opacity,
            ["--duration" as string]: flake.duration,
            ["--delay" as string]: flake.delay,
            ["--drift" as string]: flake.drift,
          }}
        />
      ))}
    </div>
  )
}
