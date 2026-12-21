export const resolve = (id: string, params: Record<string, string> = {}) =>
  id.replace(/\[(\w+)(?:=\w+)?\]/g, (_, name: string) => params[name] ?? "")
export const asset = (file: string) => `/${file}`
