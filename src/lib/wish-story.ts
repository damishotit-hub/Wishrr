import QRCode from "qrcode";
import logo from "@/assets/wishr-logo.png.asset.json";
import { naira, progressPercent } from "@/lib/format";
import type { Wish } from "@/lib/queries";

async function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function linesFor(ctx: CanvasRenderingContext2D, text: string, width: number, limit: number) {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width) { line = next; continue; }
    if (line) { lines.push(line); line = ""; }
    // Only split words that actually exceed the available width, preserving URLs.
    for (const character of word) {
      if (line && ctx.measureText(line + character).width > width) {
        lines.push(line); line = "";
      }
      line += character;
    }
  }
  if (line) lines.push(line);
  if (lines.length > limit) {
    lines.length = limit;
    let last = lines[limit - 1] ?? "";
    while (ctx.measureText(`${last}…`).width > width && last) last = last.slice(0, -1);
    lines[limit - 1] = `${last}…`;
  }
  return lines;
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.18, y - size * 0.18, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.18, y + size * 0.18, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.18, y + size * 0.18, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.18, y - size * 0.18, x, y - size);
  ctx.fill();
}

function gift(ctx: CanvasRenderingContext2D, x: number, y: number, box: (x: number, y: number, width: number, height: number, radius: number, fill: string) => void, paper: string, accent: string) {
  box(x, y + 30, 116, 92, 16, accent);
  box(x - 10, y + 12, 136, 34, 12, paper);
  box(x + 47, y + 12, 22, 110, 5, paper);
  ctx.strokeStyle = paper;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(x + 38, y + 4, 30, 20, -0.45, 0, Math.PI * 2);
  ctx.ellipse(x + 79, y + 4, 30, 20, 0.45, 0, Math.PI * 2);
  ctx.stroke();
}

/** Browser-only rendering: share artwork uses the same semantic theme as the app. */
export async function renderWishStory(wish: Wish, url: string, thankYouNote?: string | null): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't create the card.");
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(name).trim();
  const paper = color("--card"), ink = color("--card-foreground");
  const primary = color("--primary"), secondary = color("--secondary"), accent = color("--accent");
  const soft = color("--muted"), muted = color("--muted-foreground");
  const gold = color("--season-gold");
  const box = (x: number, y: number, width: number, height: number, radius: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fill();
  };
  const gratitude = wish.status === "fulfilled" ? thankYouNote?.trim() : null;
  const imageHeight = gratitude ? 580 : 700;
  const imageBottom = 220 + imageHeight;
  const byY = imageBottom + 66;
  const titleY = imageBottom + 140;

  ctx.fillStyle = paper; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalAlpha = 0.45;
  sparkle(ctx, 990, 290, 42, accent);
  sparkle(ctx, 930, 350, 18, gold);
  sparkle(ctx, 60, 1580, 30, secondary);
  ctx.globalAlpha = 1;

  const [brand, photo] = await Promise.all([loadImage(logo.url), wish.image_url ? loadImage(wish.image_url) : Promise.resolve(null)]);
  if (brand) ctx.drawImage(brand, 72, 72, 280, 280 * brand.height / brand.width);
  box(768, 91, 240, 52, 26, accent);
  ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.font = "700 23px 'Plus Jakarta Sans'";
  ctx.fillText(wish.status === "fulfilled" ? "WISH GRANTED" : "A LITTLE KINDNESS", 888, 125);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(48, 220, 984, imageHeight, 32); ctx.clip();
  if (photo) {
    const ratio = Math.max(984 / photo.width, imageHeight / photo.height);
    const sw = 984 / ratio, sh = imageHeight / ratio;
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 48, 220, 984, imageHeight);
  } else {
    ctx.fillStyle = soft; ctx.fillRect(48, 220, 984, imageHeight);
    box(128, 320, 824, 8, 4, secondary);
    ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.font = "800 100px 'Plus Jakarta Sans'";
    const textStart = gratitude ? 470 : 520;
    ctx.fillText("One wish.", 128, textStart); ctx.fillText("So much", 128, textStart + 120); ctx.fillText("possibility.", 128, textStart + 240);
    if (gratitude) gift(ctx, 790, 330, box, paper, accent);
  }
  ctx.restore();
  ctx.textAlign = "left"; ctx.fillStyle = muted; ctx.font = "600 26px 'Plus Jakarta Sans'";
  const by = wish.is_anonymous ? "A wish from the community" : `A wish by ${wish.creator_display_name}`;
  ctx.fillText(linesFor(ctx, by, 936, 1)[0] ?? "", 72, byY);
  ctx.fillStyle = ink; ctx.font = "800 64px 'Plus Jakarta Sans'";
  linesFor(ctx, wish.title, 936, 3).forEach((line, i) => ctx.fillText(line, 72, titleY + i * 80));
  const raised = Number(wish.amount_raised), goal = Number(wish.goal_amount);
  const percent = progressPercent(raised, goal);

  if (gratitude) {
    box(48, 1160, 984, 250, 28, soft);
    sparkle(ctx, 100, 1208, 18, gold);
    ctx.fillStyle = ink; ctx.font = "700 21px 'Plus Jakarta Sans'";
    ctx.fillText("A THANK-YOU FROM THE WISHER", 136, 1218);
    ctx.font = "500 30px 'Plus Jakarta Sans'";
    linesFor(ctx, `“${gratitude}”`, 880, 3).forEach((line, i) => ctx.fillText(line, 92, 1280 + i * 44));

    box(48, 1440, 984, 150, 24, accent);
    ctx.fillStyle = ink; ctx.font = "800 42px 'Plus Jakarta Sans'"; ctx.fillText(naira(raised), 88, 1498);
    ctx.fillStyle = muted; ctx.font = "500 23px 'Plus Jakarta Sans'"; ctx.fillText("raised with kindness", 88, 1532);
    ctx.textAlign = "right"; ctx.fillStyle = ink; ctx.font = "700 30px 'Plus Jakarta Sans'"; ctx.fillText(`${percent}%`, 992, 1498);
    ctx.fillStyle = muted; ctx.font = "500 23px 'Plus Jakarta Sans'"; ctx.fillText(`of ${naira(goal)}`, 992, 1532);
    box(88, 1554, 904, 14, 7, paper);
    if (percent > 0) box(88, 1554, Math.max(14, 904 * percent / 100), 14, 7, primary);
    ctx.textAlign = "left";
  } else {
    box(48, 1328, 984, 264, 24, soft);
    ctx.fillStyle = ink; ctx.font = "800 52px 'Plus Jakarta Sans'"; ctx.fillText(naira(raised), 88, 1408);
    ctx.fillStyle = muted; ctx.font = "500 26px 'Plus Jakarta Sans'"; ctx.fillText("raised with kindness", 88, 1452);
    ctx.textAlign = "right"; ctx.fillStyle = ink; ctx.font = "700 30px 'Plus Jakarta Sans'"; ctx.fillText(`${percent}%`, 992, 1408);
    ctx.fillStyle = muted; ctx.font = "500 26px 'Plus Jakarta Sans'"; ctx.fillText(`of ${naira(goal)}`, 992, 1452);
    box(88, 1484, 904, 18, 9, paper);
    if (percent > 0) box(88, 1484, Math.max(18, 904 * percent / 100), 18, 9, primary);
    ctx.textAlign = "left"; ctx.fillStyle = ink; ctx.font = "600 24px 'Plus Jakarta Sans'";
    ctx.fillText(wish.status === "fulfilled" ? "Proof that kindness makes things happen." : `${naira(Math.max(0, goal - raised))} to make this wish happen.`, 88, 1550);
  }

  // Convert semantic colors to QR-compatible hex without duplicating palette values.
  const hex = (value: string) => {
    const pixel = document.createElement("canvas").getContext("2d");
    if (!pixel) throw new Error("Couldn't create the wish link.");
    pixel.fillStyle = value; pixel.fillRect(0, 0, 1, 1);
    const channels = pixel.getImageData(0, 0, 1, 1).data;
    return `#${Array.from(channels).slice(0, 3).map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  };
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, url, { width: 176, margin: 1, errorCorrectionLevel: "M", color: { dark: hex(ink), light: hex(paper) } });
  ctx.drawImage(qr, 832, 1660, 176, 176);
  ctx.fillStyle = ink; ctx.font = "800 44px 'Plus Jakarta Sans'";
  ctx.fillText(wish.status === "fulfilled" ? "Kindness came through." : "Make it happen.", 72, 1716);
  ctx.fillStyle = muted; ctx.font = "500 26px 'Plus Jakarta Sans'"; ctx.fillText("Every little bit means a lot.", 72, 1762);
  ctx.font = "600 24px 'Plus Jakarta Sans'"; ctx.fillStyle = ink;
  ctx.fillText("Scan QR code to support", 72, 1820);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Couldn't save the card.")), "image/png"));
}
