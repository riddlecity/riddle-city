"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Share2, Shuffle, Image as ImageIcon } from "lucide-react";
import { loadPhotosForGroup } from "@/lib/photoStorage";

interface CollageGeneratorProps {
  groupId: string;
  teamName: string;
  adventureName: string;
  completionTime: string;
  riddleIds: string[];
}

// Instagram accepts anything from square to 4:5 portrait
const WIDTH = 1080;
const MIN_HEIGHT = 1080;
const MAX_HEIGHT = 1350;
const HEADER = 176;
const PAD = 20;
const GAP = 12;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

// Splits the photos into rows every possible way and keeps the split that needs the least cropping,
// so any mix of portrait and landscape shots fills the frame.
function bestLayout(aspects: number[]) {
  const n = aspects.length;
  let best = { rows: [] as number[][], heights: [] as number[], canvasHeight: MAX_HEIGHT, cost: Infinity };

  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const rows: number[][] = [[0]];
    for (let i = 1; i < n; i++) {
      if (mask & (1 << (i - 1))) rows.push([i]);
      else rows[rows.length - 1].push(i);
    }

    const natural = rows.map(
      (row) => (WIDTH - PAD * 2 - GAP * (row.length - 1)) / row.reduce((sum, i) => sum + aspects[i], 0)
    );
    const total = natural.reduce((a, b) => a + b, 0);
    const fixed = HEADER + PAD + GAP * (rows.length - 1);
    const canvasHeight = Math.round(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, total + fixed)));
    const scale = (canvasHeight - fixed) / total;
    const unevenness = Math.max(...natural) / Math.min(...natural) - 1;
    const cost = Math.abs(Math.log(scale)) + 0.15 * unevenness;

    if (cost < best.cost) best = { rows, heights: natural.map((h) => h * scale), canvasHeight, cost };
  }
  return best;
}

async function drawCollage(
  photos: HTMLImageElement[],
  teamName: string,
  adventureName: string,
  completionTime: string
): Promise<Blob | null> {
  // Also try different photo orders: mixing portrait and landscape per row often fits much better
  const attempts = Array.from({ length: 150 }, (_, n) => {
    const order = n === 0 ? photos : [...photos].sort(() => Math.random() - 0.5);
    const aspects = order.map((p) => p.naturalWidth / p.naturalHeight);
    return { order, aspects, layout: bestLayout(aspects) };
  });
  const { order, aspects, layout } = attempts.reduce((a, b) => (b.layout.cost < a.layout.cost ? b : a));

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = layout.canvasHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const logo = await loadImage("/riddle-city-logo.png");
  let textX = PAD + 8;
  if (logo) {
    const h = 136;
    const w = (logo.naturalWidth / logo.naturalHeight) * h;
    ctx.drawImage(logo, PAD, (HEADER - h) / 2, w, h);
    textX = PAD + w + 24;
  }

  const textWidth = WIDTH - textX - PAD;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 54px system-ui, sans-serif";
  ctx.fillText(teamName, textX, 76, textWidth);
  ctx.fillStyle = "#b3b3b3";
  ctx.font = "30px system-ui, sans-serif";
  ctx.fillText(adventureName, textX, 120, textWidth);
  ctx.fillStyle = "#f43f5e";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText(`⏱ ${completionTime}  ·  riddlecity.co.uk`, textX, 160, textWidth);

  let y = HEADER;
  layout.rows.forEach((row, r) => {
    const height = layout.heights[r];
    const aspectSum = row.reduce((sum, i) => sum + aspects[i], 0);
    const rowWidth = WIDTH - PAD * 2 - GAP * (row.length - 1);
    let x = PAD;

    row.forEach((i) => {
      const img = order[i];
      const width = (rowWidth * aspects[i]) / aspectSum;
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const sw = width / scale;
      const sh = height / scale;
      ctx.save();
      ctx.beginPath();
      if ("roundRect" in ctx) {
        ctx.roundRect(x, y, width, height, 14);
        ctx.clip();
      }
      // Crop from a little above centre, where faces usually are
      ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * 0.35, sw, sh, x, y, width, height);
      ctx.restore();
      x += width + GAP;
    });
    y += height + GAP;
  });

  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CollageGeneratorV2({
  groupId,
  teamName,
  adventureName,
  completionTime,
  riddleIds,
}: CollageGeneratorProps) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [collage, setCollage] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileBase = `riddle-city-${teamName.toLowerCase().replace(/\s+/g, "-")}`;

  useEffect(() => {
    let cancelled = false;
    loadPhotosForGroup(groupId, riddleIds).then((loaded) => {
      if (!cancelled) setPhotos(riddleIds.map((id) => loaded[id]).filter(Boolean));
    });
    return () => {
      cancelled = true;
    };
  }, [groupId, riddleIds]);

  const generate = useCallback(
    async (shuffle: boolean) => {
      if (!photos.length) return;
      setBusy(true);
      try {
        const images = (await Promise.all(photos.map(loadImage))).filter((i): i is HTMLImageElement => !!i);
        if (shuffle) images.sort(() => Math.random() - 0.5);
        const blob = images.length ? await drawCollage(images.slice(0, 12), teamName, adventureName, completionTime) : null;
        if (blob) setCollage({ blob, url: URL.createObjectURL(blob) });
      } finally {
        setBusy(false);
      }
    },
    [photos, teamName, adventureName, completionTime]
  );

  useEffect(() => {
    generate(false);
  }, [generate]);

  useEffect(() => () => {
    if (collage) URL.revokeObjectURL(collage.url);
  }, [collage]);

  const share = async () => {
    if (!collage) return;
    const file = new File([collage.blob], `${fileBase}-collage.jpg`, { type: "image/jpeg" });
    // The share sheet is how phones offer "Save image" and Instagram
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }
    downloadBlob(collage.blob, file.name);
  };

  const downloadAllPhotos = async () => {
    for (let i = 0; i < photos.length; i++) {
      downloadBlob(await (await fetch(photos[i])).blob(), `${fileBase}-photo-${i + 1}.jpg`);
      await new Promise((r) => setTimeout(r, 300));
    }
  };

  if (!photos.length) {
    return (
      <div className="text-center py-6 text-gray-400">
        <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No photos captured on this phone</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      {collage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={collage.url} alt="Your adventure collage" className="w-full max-w-sm mx-auto rounded-xl border border-white/10" />
      ) : (
        <p className="text-white/60 text-sm py-6">Creating your collage…</p>
      )}

      <div className="flex gap-2">
        <button
          onClick={share}
          disabled={!collage}
          className="flex-1 bg-gradient-to-r from-red-600 to-pink-600 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-full flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          Save / Share
        </button>
        {photos.length > 1 && (
          <button
            onClick={() => generate(true)}
            disabled={busy}
            className="bg-white/10 border border-white/20 disabled:opacity-50 text-white font-medium py-3 px-4 rounded-full flex items-center justify-center gap-2"
          >
            <Shuffle className="w-4 h-4" />
            Shuffle
          </button>
        )}
      </div>

      <button onClick={downloadAllPhotos} className="text-white/60 text-sm underline underline-offset-4 px-3">
        <Download className="w-4 h-4 inline mr-1" />
        Download all {photos.length} photo{photos.length !== 1 ? "s" : ""}
      </button>
      <p className="text-white/40 text-xs">Tag us @riddlecity.co.uk</p>
    </div>
  );
}
