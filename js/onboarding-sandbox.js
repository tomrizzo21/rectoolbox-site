/* New-user preview sandbox (js/onboarding.js starts it from Help, for admins only). Loaded first, before anything
   reads browser storage. When the page is opened with ?newuser=1 and a one-time pass written by the admin's tab in
   the last two minutes (or this tab already passed, so a reload stays sandboxed), browser storage is swapped for an
   in-memory copy: the page starts like a brand-new visitor, signed out, and nothing it does reaches Tom's real
   layouts, inventory, settings or account. Closing the tab throws it all away. Without the pass the flag is ignored.
   This is a convenience gate in the browser, not a security boundary: the sandbox only ever holds throwaway data. */
(() => {
  const PASS = "rt-newuser-pass",
    TAB = "rt-newuser-tab";
  if (!/[?&]newuser=1(&|$)/.test(location.search)) return;
  let ok = false;
  try {
    ok = sessionStorage.getItem(TAB) === "1";
    const t = Number(localStorage.getItem(PASS) || 0);
    if (t) localStorage.removeItem(PASS); // one use only
    if (!ok && t && Date.now() - t < 120000) ok = true;
    if (ok) sessionStorage.setItem(TAB, "1");
  } catch (e) {
    ok = false;
  }
  if (!ok) return;
  const mem = new Map();
  const fake = {
    getItem: (k) => (mem.has(String(k)) ? mem.get(String(k)) : null),
    setItem: (k, v) => void mem.set(String(k), String(v)),
    removeItem: (k) => void mem.delete(String(k)),
    clear: () => mem.clear(),
    key: (i) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size;
    },
  };
  try {
    Object.defineProperty(window, "localStorage", { value: fake, configurable: true });
    window.__rtSandbox = true;
  } catch (e) {
    console.warn("[sandbox] couldn't isolate storage; preview not started", e);
  }
})();
