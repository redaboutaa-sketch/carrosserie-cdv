// Browser-only: reduced JPEG copies of the customer's photos and video frames,
// small enough to send for analysis. Call from an event handler.
import { FRAMES_PER_VIDEO, MAX_ANALYSIS_IMAGE_BYTES } from "./devis";

const MAX_SIDE = 1280;

async function toJpeg(source: CanvasImageSource, width: number, height: number): Promise<Blob> {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas unavailable");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.8, 0.6, 0.4]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size > 0 && blob.size <= MAX_ANALYSIS_IMAGE_BYTES) return blob;
  }
  throw new Error("image too large");
}

async function photoToJpeg(photo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(photo);
  try {
    return await toJpeg(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

function once(video: HTMLVideoElement, event: "loadeddata" | "seeked"): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => done(new Error("video timeout")), 15000);
    const ok = () => done();
    const ko = () => done(new Error("video unreadable"));
    function done(error?: Error) {
      clearTimeout(timer);
      video.removeEventListener(event, ok);
      video.removeEventListener("error", ko);
      if (error) reject(error);
      else resolve();
    }
    video.addEventListener(event, ok);
    video.addEventListener("error", ko);
  });
}

async function videoToJpegs(file: File): Promise<Blob[]> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    const loaded = once(video, "loadeddata");
    video.src = url;
    await loaded;
    if (!video.videoWidth || !video.videoHeight) throw new Error("video unreadable");
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const frames: Blob[] = [];
    for (let i = 0; i < FRAMES_PER_VIDEO; i += 1) {
      const seeked = once(video, "seeked");
      video.currentTime = (duration * (i + 0.5)) / FRAMES_PER_VIDEO;
      await seeked;
      frames.push(await toJpeg(video, video.videoWidth, video.videoHeight));
    }
    return frames;
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}

// `skipped` counts the files this browser could not read; they are left out of the analysis only.
export async function prepareAnalysisImages(photos: readonly File[], videos: readonly File[]): Promise<{ images: Blob[]; skipped: number }> {
  const images: Blob[] = [];
  let skipped = 0;
  for (const photo of photos) {
    try {
      images.push(await photoToJpeg(photo));
    } catch {
      skipped += 1;
    }
  }
  for (const video of videos) {
    try {
      images.push(...(await videoToJpegs(video)));
    } catch {
      skipped += 1;
    }
  }
  return { images, skipped };
}
