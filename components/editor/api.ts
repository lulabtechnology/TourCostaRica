export class RequestError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T>(endpoint: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const file = body instanceof Blob;
  const response = await fetch("/api/admin/" + endpoint, {
    method, credentials: "same-origin", cache: "no-store",
    headers: { "X-Blog": "1", ...(body ? { "Content-Type": file ? body.type : "application/json" } : {}) },
    body: body ? file ? body : JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new RequestError(data.error || "No se pudo completar la operación. Inténtalo de nuevo.", response.status);
  return data;
}

async function compress(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 25000000) {
    throw new Error("Elige una imagen JPG, PNG o WebP de hasta 25 MB.");
  }
  if (file.size < 3600000) return file;
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2048 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", .86));
    if (!blob || blob.size >= 4000000) throw new Error("Selecciona una imagen más pequeña.");
    return blob;
  } finally { image.close(); }
}
export async function upload(file: File) {
  return (await api<{ src: string }>("images", await compress(file))).src;
}
