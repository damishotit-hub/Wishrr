import { useEffect, useRef, useState } from "react";
import { Heart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isSupportInvitationPage, shouldShowSupportInvitation, type SupportEngagement } from "@/lib/support-invitation";
import { SupportWishrDialog } from "./SupportWishrDialog";

const KEY = "wishr-support-invitation";
const EMPTY: SupportEngagement = { scrolled: false, interacted: false, dismissed: false };

export function SupportInvitation({ pathname }: { pathname: string }) {
  const [engagement, setEngagement] = useState(EMPTY);
  const [open, setOpen] = useState(false);
  const [unobstructed, setUnobstructed] = useState(true);
  const dismissedRef = useRef(false);
  useEffect(() => {
    let state = { ...EMPTY };
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      if (saved) state = { scrolled: saved.scrolled === true, interacted: saved.interacted === true, dismissed: saved.dismissed === true };
    } catch { /* Storage is optional. */ }
    setEngagement(state);
    const update = () => {
      state.dismissed = state.dismissed || dismissedRef.current;
      setEngagement({ ...state });
      try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Continue without storage. */ }
    };
    const scroll = () => {
      if (isSupportInvitationPage(pathname) && window.scrollY >= Math.max(320, window.innerHeight * .5)) { state.scrolled = true; update(); }
    };
    const activity = (event: MouseEvent) => {
      const target = event.target;
      if (!isSupportInvitationPage(pathname) || !(target instanceof Element) || target.closest("[data-support-invitation], [role=dialog]")) return;
      if (target.closest("a[href], button, [role=button]")) { state.interacted = true; update(); }
    };
    const observer = new MutationObserver(() => setUnobstructed(!document.querySelector('[role="dialog"], .brand-intro')));
    observer.observe(document.body, { childList: true, subtree: true });
    setUnobstructed(!document.querySelector('[role="dialog"], .brand-intro'));
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("click", activity, true);
    return () => { observer.disconnect(); window.removeEventListener("scroll", scroll); document.removeEventListener("click", activity, true); };
  }, [pathname]);

  function dismiss() {
    dismissedRef.current = true;
    const next = { ...engagement, dismissed: true };
    setEngagement(next);
    try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Optional storage. */ }
  }
  const visible = isSupportInvitationPage(pathname) && shouldShowSupportInvitation(engagement) && unobstructed;
  return <>
    {visible ? <aside data-support-invitation aria-label="Support Wishr invitation" className="support-invitation reveal border border-line bg-card p-5 text-card-foreground motion-reduce:animate-none">
      <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm font-bold"><Heart className="size-4 text-accent-foreground" />Keep kindness going</span><Button variant="ghost" size="icon" className="size-7 shrink-0" aria-label="Dismiss support invitation" onClick={dismiss}><X className="size-4" /></Button></div>
      <p className="mt-2 text-sm leading-6 text-mute">Love what Wishr is doing? It’s free to use. Optional support helps cover the costs of keeping it running.</p>
      <div className="mt-3 flex gap-2"><Button size="sm" onClick={() => { dismiss(); setOpen(true); }}>Support Wishr</Button><Button variant="ghost" size="sm" onClick={dismiss}>Not now</Button></div>
    </aside> : null}
    <SupportWishrDialog open={open} onOpenChange={setOpen} context="community" />
  </>;
}