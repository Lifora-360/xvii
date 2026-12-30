/* The first Android app kept everything inside itself. The new one hands that over once, before anything else reads this device. */
type Old = { old?: () => string; kept?: () => void };
try {
  const b = (window as unknown as { XVIIAndroid?: Old }).XVIIAndroid, t = b?.old?.();
  if (t) { if (!localStorage.getItem('xvii.v1') && !localStorage.getItem('xvii.me')) { JSON.parse(t); localStorage.setItem('xvii.v1', t); } b!.kept?.(); }
} catch { /* unreadable, or no room: the app keeps its copy and tries again next time */ }
export {};
