export function localDebuggingPort(value: string | undefined): string | null {
  const port = value?.trim() ?? ''
  if (!/^[0-9]+$/.test(port)) {
    return null
  }
  const number = Number(port)
  if (number < 1024 || number > 65535) {
    return null
  }
  return String(number)
}
