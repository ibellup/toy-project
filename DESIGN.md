# Design

Where design work starts. Decision contracts in `docs/decisions/` own every
rule; this file holds values and points at the contract that owns each element.

## Values

Source: `app/globals.css`. Update this section when that source changes.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` |
| `--primary` | `oklch(0.527 0.154 150.069)` | `oklch(0.448 0.119 151.328)` |
| `--primary-foreground` | `oklch(0.982 0.018 155.826)` | `oklch(0.982 0.018 155.826)` |
| `--secondary` | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--chart-1` | `oklch(0.87 0 0)` | `oklch(0.87 0 0)` |
| `--chart-2` | `oklch(0.556 0 0)` | `oklch(0.556 0 0)` |
| `--chart-3` | `oklch(0.439 0 0)` | `oklch(0.439 0 0)` |
| `--chart-4` | `oklch(0.371 0 0)` | `oklch(0.371 0 0)` |
| `--chart-5` | `oklch(0.269 0 0)` | `oklch(0.269 0 0)` |

Text roles: body `--font-sans` (IBM Plex Sans), headings `--font-heading` (Source Sans 3).
Radius and spacing: `--radius` `0.875rem`; Tailwind spacing scale.

## Components

Source: `components/ui/`. Update this section when it changes.

- `Button`

## Rejected patterns

- Custom markup for UI that shadcn already provides → [ui-composition](docs/decisions/ui-composition.md)
- Per-screen raw color overrides instead of semantic tokens → [ui-composition](docs/decisions/ui-composition.md)
- Single-hue preset chart colors for memo types → [type-colors](docs/decisions/type-colors.md)

## Map

- General controls, forms, overlays, and feedback → [ui-composition](docs/decisions/ui-composition.md)
- Page shell, content width, and section spacing → [ui-composition](docs/decisions/ui-composition.md)
- Loading, empty, error, success, and disabled states → [ui-composition](docs/decisions/ui-composition.md)
- Memo type colors in treemap tiles, type chips, and memo badges → [type-colors](docs/decisions/type-colors.md)
