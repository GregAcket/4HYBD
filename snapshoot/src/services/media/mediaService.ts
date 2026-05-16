import axiosInstance from "@/services/api/axiosInstance";

export async function uploadMedia(
  blob: Blob,
  mimeType: string,
): Promise<string> {
  const ext = mimeType.split("/")[1] ?? "jpg";
  const formData = new FormData();
  formData.append("file", blob, `media.${ext}`);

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
