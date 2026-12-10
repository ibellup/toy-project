import { appIcon } from "@/lib/app-icon"

const SIZES = [96, 192, 512]

export function generateImageMetadata() {
  return SIZES.map((size) => ({ id: String(size), contentType: "image/png", size: { width: size, height: size } }))
}

export default async function Icon({ id }: { id: Promise<string> }) {
  return appIcon(Number(await id))
}
