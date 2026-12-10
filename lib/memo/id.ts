/** Random id that also works outside secure contexts, where `crypto.randomUUID` is missing. */
export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
