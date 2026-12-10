import { ImageResponse } from "next/og"

// The app's mark: a 3×3 patch of grass on the primary green (light theme `--primary`, about #008236).
const ON = [1, 0, 1, 0, 1, 1, 1, 0, 1]

/** Draw the mark at `size` px; `inset` leaves room for platforms that crop icons into a circle. */
export function appIcon(size: number, inset = 0.22) {
  const cell = Math.round((size * (1 - inset * 2)) / 3.4)
  const gap = Math.round(cell * 0.2)
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#008236" }}>
        <div style={{ display: "flex", flexWrap: "wrap", width: cell * 3 + gap * 2, gap }}>
          {ON.map((on, i) => (
            <div
              key={i}
              style={{ width: cell, height: cell, borderRadius: cell * 0.25, background: on ? "#ffffff" : "rgba(255,255,255,0.45)" }}
            />
          ))}
        </div>
      </div>
    ),
    { width: size, height: size }
  )
}
