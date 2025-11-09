import { execSync } from "child_process";
import path from "path";

export const isCompressedFile = (filename: string) => {
  return filename.endsWith(".zip");
};

export const unzip = (directory: string, filename: string) => {
  if (isCompressedFile(filename) === false) {
    return path.join(directory, filename);
  }

  const absolutePath = path.join(directory, filename);

  execSync(`unzip -o "${absolutePath}"`, {
    cwd: directory,
    stdio: "inherit",
  });

  return absolutePath.replace(/\.zip$/, "");
};