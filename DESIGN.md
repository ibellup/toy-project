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
| `--chart-1` | `oklch(0.712 0.194 13.428)` | `oklch(0.712 0.194 13.428)` |
| `--chart-2` | `oklch(0.705 0.213 47.604)` | `oklch(0.705 0.213 47.604)` |
| `--chart-3` | `oklch(0.623 0.214 259.815)` | `oklch(0.623 0.214 259.815)` |
| `--chart-4` | `oklch(0.828 0.189 84.429)` | `oklch(0.828 0.189 84.429)` |
| `--chart-5` | `oklch(0.606 0.25 292.717)` | `oklch(0.606 0.25 292.717)` |
| `--type-6` | `oklch(0.704 0.14 182.503)` | `oklch(0.704 0.14 182.503)` |
| `--type-7` | `oklch(0.667 0.295 322.15)` | `oklch(0.667 0.295 322.15)` |
| `--type-8` | `oklch(0.554 0.046 257.417)` | `oklch(0.554 0.046 257.417)` |
| `--type-9` | `oklch(0.648 0.2 131.684)` | `oklch(0.648 0.2 131.684)` |
| `--type-10` | `oklch(0.473 0.137 46.201)` | `oklch(0.473 0.137 46.201)` |
| `--type-ink-dark` | `oklch(0.145 0 0)` | `oklch(0.145 0 0)` |
| `--type-ink-light` | `oklch(0.985 0 0)` | `oklch(0.985 0 0)` |

Text roles: body `--font-sans` (IBM Plex Sans), headings `--font-heading` (Source Sans 3).
Radius and spacing: `--radius` `0.875rem`; Tailwind spacing scale.

## Components

Source: `components/ui/`. Update this section when it changes.

- `AlertDialog`
- `Badge`
- `Button`
- `Card`
- `Dialog`
- `DropdownMenu`
- `Empty`
- `Field`
- `Input`
- `Item`
- `Label`
- `Separator`
- `Sheet`
- `Skeleton`
- `Toast`
- `Toggle` (variant `chip`: rounded, primary-filled when pressed)
- `ToggleGroup`

## Rejected patterns

- Custom markup for UI that shadcn already provides → [ui-composition](docs/decisions/ui-composition.md)
- Per-screen raw color overrides instead of semantic tokens → [ui-composition](docs/decisions/ui-composition.md)
- Single-hue preset chart colors for memo types → [type-colors](docs/decisions/type-colors.md)

## Map

- General controls, forms, overlays, and feedback → [ui-composition](docs/decisions/ui-composition.md)
- Page shell, content width, and section spacing → [ui-composition](docs/decisions/ui-composition.md)
- Loading, empty, error, success, and disabled states → [ui-composition](docs/decisions/ui-composition.md)
- Memo type colors in treemap tiles, type chips, and memo badges → [type-colors](docs/decisions/type-colors.md)
