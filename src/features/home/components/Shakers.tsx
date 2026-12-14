import { useId } from "react";

// The front of the holder masks the lower portion of each glass shaker.
export function Shakers() {
  const id = useId().replace(/:/g, "");
  const paint = (key: string) => "url(#" + id + key + ")";
  return (
    <g>
      <defs>
        <linearGradient id={id + "glass"}>
          <stop stopColor="#98958b" />
          <stop offset=".045" stopColor="#f9faf7" />
          <stop offset=".12" stopColor="#c6c7bd" />
          <stop offset=".26" stopColor="#fcfdf7" />
          <stop offset=".55" stopColor="#f0f0e9" />
          <stop offset=".9" stopColor="#9b9b93" />
          <stop offset=".96" stopColor="#e9e9de" />
          <stop offset="1" stopColor="#858681" />
        </linearGradient>
        <linearGradient id={id + "salt"}>
          <stop stopColor="#c7c3b9" />
          <stop offset=".26" stopColor="#fffef9" />
          <stop offset=".62" stopColor="#f4f3ec" />
          <stop offset="1" stopColor="#b6b3a8" />
        </linearGradient>
        <linearGradient id={id + "pepper"}>
          <stop stopColor="#342d25" />
          <stop offset=".25" stopColor="#675646" />
          <stop offset=".65" stopColor="#382f25" />
          <stop offset="1" stopColor="#211c16" />
        </linearGradient>
        <linearGradient id={id + "cap"}>
          <stop stopColor="#51504a" />
          <stop offset=".04" stopColor="#b3b1a8" />
          <stop offset=".15" stopColor="#f0efe7" />
          <stop offset=".23" stopColor="#fffffc" />
          <stop offset=".32" stopColor="#deded7" />
          <stop offset=".53" stopColor="#aeaea7" />
          <stop offset=".68" stopColor="#64655f" />
          <stop offset=".78" stopColor="#45453e" />
          <stop offset=".93" stopColor="#a8a99f" />
          <stop offset="1" stopColor="#5c5b56" />
        </linearGradient>
        <linearGradient id={id + "lid"} x2=".6" y2="1">
          <stop stopColor="#a2a19a" />
          <stop offset=".5" stopColor="#fafaf5" />
          <stop offset="1" stopColor="#cbc9bd" />
        </linearGradient>
        <pattern id={id + "grains"} width="17" height="19" patternUnits="userSpaceOnUse">
          {Array.from({ length: 54 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 7.37) % 17}
              cy={(i * i * 3.23) % 19}
              r={0.37 + (i % 4) * 0.19}
              fill={i % 3 ? "#140e06" : "#efcd98"}
              opacity={0.13 + (i % 4) * 0.08}
            />
          ))}
        </pattern>
        <path id={id + "fill"} d="M-25 62 Q-25 54 -19 53 Q-6 55 5 52 T24 54 L26 61 29 144 H-29Z" />
      </defs>
      {["salt", "pepper"].map((kind, i) => (
        <g key={kind} transform={i ? "translate(232 18)" : "translate(143 3)"}>
          <path
            d="M-22 26H22V37C22 46 28 44 29 58L33 144H-33L-29 58C-28 44-22 46-22 37Z"
            fill={paint("glass")}
            stroke="#79786a"
            strokeOpacity=".44"
            strokeWidth=".7"
          />
          <use href={"#" + id + "fill"} fill={paint(kind)} />
          <use href={"#" + id + "fill"} fill={paint("grains")} opacity={i ? 1 : 0.18} />
          <path
            d="M-17 36Q-16 46-23 53L-26 135H-20L-17 54Q-12 44-13 36Z"
            fill="white"
            opacity=".38"
          />
          <path d="M-9 48Q-12 53-11 60L-13 138H-2L-3 53Z" fill="white" opacity=".12" />
          <path d="M21 50 24 56 28 140H23Z" fill="white" opacity=".3" />
          <ellipse cy="31" rx="22.4" ry="7.5" fill="#625f57" opacity=".52" />
          <path d="M-25 12Q-25 6-20 5H20Q25 6 25 12V28C25 40-25 40-25 28Z" fill={paint("cap")} />
          <ellipse
            cy="9"
            rx="24.35"
            ry="8.6"
            fill={paint("lid")}
            stroke="#f8f6f0"
            strokeWidth=".8"
          />
          <path d="M-25 26C-25 38 25 38 25 26" fill="none" stroke="#32312b" opacity=".48" />
          <path d="M-25 27C-25 39 25 39 25 27" fill="none" stroke="white" opacity=".54" />
          <g fill="#34332f" stroke="#98968b" strokeWidth=".45">
            <ellipse cy="9" rx="2.2" ry="1.1" />
            {Array.from({ length: i ? 4 : 6 }, (_, n) => {
              const a = (n * Math.PI) / (i ? 2 : 3);
              return (
                <ellipse key={n} cx={10 * Math.cos(a)} cy={9 + 4 * Math.sin(a)} rx="2" ry="1.05" />
              );
            })}
          </g>
        </g>
      ))}
    </g>
  );
}
