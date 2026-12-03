/* New-user welcome (BACKLOG "New-user onboarding and simulation", Tom 2026-11-30).
   - A new account's first sign-in, with no gear of its own, asks once: start with the basic recording package
     (Rode NT1 + Shure SM57, a 2-channel USB interface, two boom stands, two clips) or an empty inventory.
     Not asked: admins (the inventory sheet is theirs), accounts made before this shipped, anyone with gear, or a
     team's shared gear (never changed for everyone from one person's welcome). Answering or closing it sets the
     setting "onboarding.welcomeDone", which travels with the account, so it never shows again.
   - Help › Show welcome again reopens it (also in Ctrl+K).
   - Help › Preview new-user experience (admins only) opens a sandboxed tab (js/onboarding-sandbox.js) that starts
     like a brand-new visitor and shows the welcome; nothing there is saved. */
const onboarding = (() => {
  const DONE = "onboarding.welcomeDone",
    SINCE = Date.parse("2026-11-30T00:00:00Z"); // accounts older than this are returning users
  let box = null;

  function applyBasicPackage() {
    const I = inv();
    for (const k in OWNED0) I.micOwned[k] = k === "Rode NT1" || k === "Shure SM57" ? 1 : 0;
    I.starterPackage = true;
    I.rig = ["basic2"];
    I.standOwned = { boom: 2, tall: 0, short: 0 };
    const clip = I.acc.find((a) => a.name === "Mic clip");
    if (clip) clip.owned = Math.max(clip.owned || 0, 2);
    else I.acc.push({ name: "Mic clip", owned: 2, add: 0 });
    applyMicOwned();
    save();
    if (typeof renderInvTabs === "function" && typeof res !== "undefined" && res) renderInvTabs();
    window.dispatchEvent(new Event("rt:inventorychange"));
  }

  /* An empty inventory: no mics, stands or clips (the interface rig is left as it is). */
  function applyEmpty() {
    const I = inv();
    for (const k in OWNED0) I.micOwned[k] = 0;
    I.standOwned = { boom: 0, tall: 0, short: 0 };
    const clip = I.acc.find((a) => a.name === "Mic clip");
    if (clip) clip.owned = 0;
    applyMicOwned();
    save();
    if (typeof renderInvTabs === "function" && typeof res !== "undefined" && res) renderInvTabs();
    window.dispatchEvent(new Event("rt:inventorychange"));
  }
  /* Gear of the person's own: anything beyond the new layout's untouched starter (NT1 + SM57). */
  function hasOwnGear() {
    const I = inv();
    if (Object.values(I.micAdd).some((n) => n > 0) || Object.keys(I.custom).length) return true;
    const mics = Object.keys(MODELS).filter((k) => (MODELS[k].n || 0) > 0).sort().join("|");
    return !(I.starterPackage && (mics === "" || mics === "Rode NT1|Shure SM57"));
  }

  function close(choice) {
    if (!box) return;
    box.remove();
    box = null;
    settings.set(DONE, true);
    if (choice === "basic") applyBasicPackage();
    if (choice === "empty") applyEmpty();
    if (typeof status === "function")
      status(choice === "basic" ? "Basic recording package added to your inventory." : choice === "empty" ? "Starting with an empty inventory: add your gear in Inventory." : "");
  }

  function show() {
    if (box) return;
    box = document.createElement("div");
    box.id = "welcome";
    box.className = "modalBg";
    box.innerHTML = `<div class="mmBox welcomeCard" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
      <button class="welcomeX" data-welcome="close" aria-label="Close welcome">×</button>
      <h2 id="welcomeTitle">Welcome to Rec Toolbox</h2>
      <p>What gear should your inventory start with? You can change it any time in Inventory.</p>
      <div class="welcomeChoices">
        <button data-welcome="basic"><b>Basic recording package</b><span class="m">Rode NT1 and Shure SM57, a 2-channel USB interface, two boom stands and two mic clips</span></button>
        <button data-welcome="empty"><b>Empty inventory</b><span class="m">Start blank and add what you own</span></button>
      </div>
      <p class="m">Not sure where to begin? Help › Feature guide lists what the planner can do.</p></div>`;
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-welcome]");
      if (b) close(b.dataset.welcome);
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close("close");
      }
    });
    document.body.appendChild(box);
    box.querySelector('[data-welcome="basic"]').focus();
  }

  /* Should this signed-in user be welcomed? */
  async function maybeWelcome(u) {
    if (!u || settings.get(DONE)) return;
    const made = Date.parse(u.created_at || "");
    if (!made || made < SINCE) return; // no date: not a real new account (Supabase always sends one)
    let admin = false;
    try {
      admin = await catalogUI.isAdmin();
    } catch (e) {}
    if (admin || account.user !== u || settings.get(DONE)) return;
    if (typeof team === "object" && team.gear) return;
    if (hasOwnGear()) return;
    show();
  }

  function preview() {
    try {
      localStorage.setItem("rt-newuser-pass", String(Date.now()));
    } catch (e) {
      return status("Browser storage is blocked, so the preview can't start.");
    }
    window.open(location.pathname + "?newuser=1", "_blank");
  }

  function init() {
    $("onboardingRestart").onclick = () => {
      settings.reset(DONE);
      show();
    };
    $("onboardingPreview").onclick = preview;
    if (window.__rtSandbox) {
      const bar = document.createElement("div");
      bar.id = "sandboxBar";
      bar.textContent = "New-user preview: a throwaway copy, signed out. Nothing here is saved; close the tab to end it.";
      document.body.prepend(bar);
      setTimeout(show, 0);
      return;
    }
    if (typeof account === "object" && account.onChange)
      account.onChange(async (u) => {
        let admin = false;
        if (u)
          try {
            admin = await catalogUI.isAdmin();
          } catch (e) {}
        $("onboardingPreview").hidden = !admin;
        setTimeout(() => maybeWelcome(u), 300); // after the team and owner-stock checks settle
      });
  }
  init();
  return { show, preview, maybeWelcome, applyBasicPackage, applyEmpty, hasOwnGear };
})();
