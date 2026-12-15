import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

import DiaryCover from "./DiaryCover";

export default function CoverPicker({ entry, file, onChange, busy }) {
  const input = useRef(null);
  const [preview, setPreview] = useState();
  const [error, setError] = useState("");

  const hasImage = file || (entry?.hasCover && file !== null);

  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function select(event) {
    const selected = event.target.files[0];
    event.target.value = "";

    if (!selected) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(selected.type) ||
      selected.size > 8 * 1024 * 1024
    ) {
      setError("Hãy chọn ảnh JPG, PNG hoặc WebP tối đa 8 MB.");
      return;
    }

    setError("");
    onChange(selected);
  }

  return (
    <div className="cover-picker">
      <input
        ref={input}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        onChange={select}
      />

      {file
        ? preview && <img src={preview} alt="Xem trước ảnh bìa" />
        : hasImage && <DiaryCover entry={entry} />}

      <div className="cover-controls">
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current.click()}
        >
          <ImagePlus /> {hasImage ? "Đổi ảnh" : "Thêm ảnh bìa"}
        </button>

        {hasImage ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setError("");
              onChange(null);
            }}
          >
            <Trash2 /> Gỡ ảnh
          </button>
        ) : (
          <small>JPG, PNG, WebP · Tối đa 8 MB</small>
        )}
      </div>

      {error && <small role="alert">{error}</small>}
    </div>
  );
}
