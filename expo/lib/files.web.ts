import * as picker from "expo-document-picker";

export type PickedFile = { uri: string; name: string; mimeType: string; size: number };

export async function shareText(fileName: string, text: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export const canPickFiles = true;

export async function pickFile(types: string[] = ["*/*"]): Promise<PickedFile | null> {
  const result = await picker.getDocumentAsync({ type: types, multiple: false });
  const file = result.assets?.[0];
  if (result.canceled || !file) return null;
  return { uri: file.uri, name: file.name, mimeType: file.mimeType ?? "application/octet-stream", size: file.size ?? 0 };
}
