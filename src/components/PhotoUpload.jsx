import { useRef, useState } from "react";
import { Camera, ImagePlus, X, Loader2 } from "lucide-react";

const MAX_PHOTOS = 4;
const MAX_DIMENSION = 640;

function resizeToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PhotoUpload({ photos, onChange }) {
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const remaining = MAX_PHOTOS - photos.length;

  async function ingest(fileList) {
    const files = Array.from(fileList || []).slice(0, remaining);
    if (files.length === 0) return;
    setBusy(true);
    try {
      const dataUrls = await Promise.all(files.map(resizeToDataUrl));
      onChange([...photos, ...dataUrls]);
    } finally {
      setBusy(false);
    }
  }

  function handleInput(e) {
    ingest(e.target.files);
    e.target.value = "";
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    ingest(e.dataTransfer.files);
  }

  function removeAt(i) {
    onChange(photos.filter((_, idx) => idx !== i));
  }

  return (
    <div>
      {photos.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {photos.map((src, i) => (
            <div key={i} className="group relative h-20 w-20 overflow-hidden rounded-lg border border-rule">
              <img src={src} alt={`Waste photo ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                aria-label="Remove photo"
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/85 text-bone opacity-0 shadow transition-opacity group-hover:opacity-100"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            dragOver ? "border-accent bg-accent/5" : "border-rule"
          }`}
        >
          {busy ? (
            <div className="flex items-center gap-2 text-sm text-bone2">
              <Loader2 size={16} className="animate-spin" /> Processing…
            </div>
          ) : (
            <>
              <p className="text-xs text-bone2">Drag photos here, or</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => cameraRef.current?.click()}
                  className="btn-ghost flex items-center gap-1.5"
                >
                  <Camera size={14} /> Take Photo
                </button>
                <button
                  type="button"
                  onClick={() => galleryRef.current?.click()}
                  className="btn-ghost flex items-center gap-1.5"
                >
                  <ImagePlus size={14} /> Choose from Gallery
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Camera capture — mobile browsers open the device camera directly */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleInput}
      />
      {/* Gallery / file picker — no capture attribute, so it opens the photo library / file browser */}
      <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleInput} />

      <p className="label mt-2 text-[9px] text-bone2">
        {photos.length}/{MAX_PHOTOS} photos · stored on this device for the demo
      </p>
    </div>
  );
}
