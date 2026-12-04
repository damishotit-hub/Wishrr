import { useState } from "react";
import { Copy, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { naira } from "@/lib/format";
import { PLATFORM_SUPPORT_BANK, TIP_PRESETS } from "@/lib/platform-support";

export function SupportWishrDialog({ open, onOpenChange, context = "wish" }: { open: boolean; onOpenChange: (open: boolean) => void; context?: "wish" | "community" }) {
  const [amount, setAmount] = useState("1000");
  const [details, setDetails] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const value = Number(amount);
  const valid = Number.isSafeInteger(value) && value > 0;
  async function copy(text: string, label: string) {
    try { await navigator.clipboard.writeText(text); setCopied(`${label} copied`); setError(null); }
    catch { setError("Couldn't copy. You can select the details instead."); }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[90dvh] w-[calc(100vw-32px)] max-w-md overflow-y-auto rounded-2xl bg-card motion-reduce:animate-none">
      <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground"><Heart className="size-5" /></span>
      <DialogTitle className="font-display text-xl">Support Wishr</DialogTitle>
      <DialogDescription className="text-sm leading-6 text-mute">{context === "community" ? "Wishr is free to use. If you love what’s happening here, you can help with the everyday costs of keeping it running. Any amount is welcome, and it’s always your choice." : "Thanks for offering to cover this wish. If you'd like, you can also help keep Wishr going."}</DialogDescription>
      <p className="text-xs leading-5 text-mute">Completely optional. This is a separate transfer to Wishr, not a wisher. Support doesn't count toward any wish.{context === "wish" ? " Your wish transfer still needs the wisher's confirmation." : " You can keep using Wishr whether you support or not."}</p>
      {details ? <div className="space-y-3">
        <p className="text-sm font-semibold">Send {naira(value)} to support Wishr</p>
        {([ ["Bank", PLATFORM_SUPPORT_BANK.bank_name], ["Account number", PLATFORM_SUPPORT_BANK.account_number], ["Account name", PLATFORM_SUPPORT_BANK.account_name], ["Tip amount", naira(value)] ] as const).map(([label, text]) => <div key={label} className="flex items-center justify-between gap-3 border-b border-line pb-3"><div className="min-w-0"><p className="text-xs text-mute">{label}</p><p className="break-words text-sm font-semibold">{text}</p></div><Button variant="outline" size="icon" aria-label={`Copy tip ${label.toLowerCase()}`} title={`Copy ${label}`} onClick={() => void copy(text,label)}><Copy className="size-4" /></Button></div>)}
        <p className="text-xs leading-5 text-mute">Transfer using your banking app. Wishr does not process or automatically confirm this payment.</p>
        <Button variant="ghost" onClick={() => setDetails(false)}>Change amount</Button>
      </div> : <>
        <div className="grid grid-cols-4 gap-2">{TIP_PRESETS.map((tip) => <Button key={tip} variant={value === tip ? "default" : "outline"} className="min-w-0 px-1 text-xs" onClick={() => setAmount(String(tip))}>{naira(tip)}</Button>)}</div>
        <label className="text-xs font-semibold">Custom tip (₦)<input aria-label="Custom platform tip" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g,""))} className="mt-2 w-full rounded-lg border border-line bg-canvas px-3 py-3 text-sm" /></label>
        <Button disabled={!valid} onClick={() => { setDetails(true); setCopied(null); }}>Support Wishr {valid ? naira(value) : ""}</Button>
      </>}
      {copied ? <p role="status" className="text-xs text-success">{copied}</p> : null}
      {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}
      <Button variant="outline" onClick={() => onOpenChange(false)}>{details ? "Done" : "Not now"}</Button>
    </DialogContent>
  </Dialog>;
}