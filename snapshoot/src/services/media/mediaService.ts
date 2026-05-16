import axiosInstance from "@/services/api/axiosInstance";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

function normalizeMime(raw: string): string {
  const base = raw.split(";")[0].trim().toLowerCase();
  if (base in EXTENSIONS) return base;
  if (base === "image/jpg") return "image/jpeg";
  if (base.startsWith("video/")) return "video/mp4";
  return "image/jpeg";
}

export async function uploadMedia(
  blob: Blob,
  mimeType: string,
): Promise<string> {
  const normalized = normalizeMime(mimeType || blob.type);
  const ext = EXTENSIONS[normalized] ?? "bin";
  const uploadBlob =
    blob.type === normalized ? blob : new Blob([blob], { type: normalized });

  const formData = new FormData();
  formData.append("file", uploadBlob, `media.${ext}`);

  const res = await axiosInstance.post<{ url: string }>(
    "/api/media",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );

  const { url } = res.data;
  // The server returns a relative path (e.g. /media/uid/file.jpg) — prefix with the API base URL
  const base = axiosInstance.defaults.baseURL ?? "";
  return url.startsWith("http") ? url : `${base}${url}`;
}
