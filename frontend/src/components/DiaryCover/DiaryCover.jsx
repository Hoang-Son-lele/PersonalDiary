import { useEffect, useState } from "react";

import { coverUrl } from "../../services/api";
import "./cover.css";

function PrivateCover({ url, className }) {
  const [src, setSrc] = useState();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;

    async function load() {
      const response = await fetch(url, {
        headers: { Authorization: "Bearer " + sessionStorage.getItem("token") },
        signal: controller.signal,
      });

      if (!response.ok) throw new Error();

      const blob = await response.blob();

      if (!controller.signal.aborted) {
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      }
    }

    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (failed) return <small>Không tải được ảnh bìa.</small>;
  if (!src) return null;

  return <img className={className} src={src} alt="Ảnh bìa nhật ký" />;
}

export default function DiaryCover({ entry, small = false }) {
  if (!entry?.hasCover) return null;

  const url = coverUrl(entry, small);
  const className = small ? "cover-thumbnail" : "cover-full";

  if (!entry.isPublic) {
    return <PrivateCover key={url} url={url} className={className} />;
  }

  return (
    <img className={className} src={url} loading="lazy" alt="Ảnh bìa nhật ký" />
  );
}
