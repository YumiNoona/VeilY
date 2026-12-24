export function pillStyle(items: readonly string[], value: string) {
  return {"--slots": items.length, "--slot": Math.max(0, items.indexOf(value))} as React.CSSProperties;
}
