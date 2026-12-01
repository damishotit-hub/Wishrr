import { useEffect, useState, type ReactNode } from "react";
import logo from "@/assets/wishr-logo.png.asset.json";

export function BrandIntro({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    const exitTimer = window.setTimeout(() => setLeaving(true), 1800);
    const finishTimer = window.setTimeout(() => setVisible(false), 2350);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
    };
  }, []);

  return (
    <>
      <div inert={visible} aria-hidden={visible}>
        {children}
      </div>
      {visible ? (
        <div
          className={`brand-intro${leaving ? " brand-intro--leaving" : ""}`}
          role="status"
          aria-label="Opening Wishr"
        >
          <div className="brand-intro__ambient" aria-hidden="true" />
          <div className="brand-intro__lockup">
            <span className="brand-intro__symbol" aria-hidden="true">
              <img src={logo.url} alt="" draggable="false" />
            </span>
            <span className="brand-intro__name" aria-hidden="true">
              <img src={logo.url} alt="" draggable="false" />
            </span>
          </div>
          <span className="sr-only">Wishr</span>
        </div>
      ) : null}
    </>
  );
}
