// src/utils/pathHelper.ts
import path from "path";
import fs from "fs";

export function safeJoin(base: string, target: string) {
  const targetPath = path.normalize(path.join(base, target));
  if (!targetPath.startsWith(path.normalize(base))) {
    throw new Error("Invalid path");
  }
  return targetPath;
}

export function fileExists(filePath: string) {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}
