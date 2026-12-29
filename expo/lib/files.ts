// Sharing text out of the app and picking a file. The browser versions are in files.web.ts.
import { requireOptionalNativeModule } from "expo";
import { File, Paths } from "expo-file-system";

export type PickedFile = { uri: string; name: string; mimeType: string; size: number };

export async function shareText(fileName: string, text: string): Promise<void> {
  if (!requireOptionalNativeModule("ExpoSharing")) throw new Error("The app is still updating its sharing capability");
  const sharing = require("expo-sharing") as typeof import("expo-sharing");
  const file = new File(Paths.cache, fileName);
  file.write(text);
  await sharing.shareAsync(file.uri, { mimeType: "text/csv", UTI: "public.comma-separated-values-text", dialogTitle: fileName });
}

// False until the phone has the app version that includes the file chooser.
export const canPickFiles = requireOptionalNativeModule("ExpoDocumentPicker") !== null;

export async function pickFile(types: string[] = ["*/*"]): Promise<PickedFile | null> {
  if (!canPickFiles) return null;
  const picker = require("expo-document-picker") as typeof import("expo-document-picker");
  const result = await picker.getDocumentAsync({ type: types, copyToCacheDirectory: true, multiple: false });
  const file = result.assets?.[0];
  if (result.canceled || !file) return null;
  return { uri: file.uri, name: file.name, mimeType: file.mimeType ?? "application/octet-stream", size: file.size ?? 0 };
}
