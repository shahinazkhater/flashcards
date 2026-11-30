
import multer from "multer";
import path from "node:path";

import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";

const uploadDir = path.resolve(process.cwd(), "uploads");

mkdirSync(uploadDir, { recursive: true });

// Save uploaded images to the uploads folder
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },

  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, `${randomUUID()}${extension}`);
  },
});

export const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error(
          "Only JPEG, PNG, WebP, and GIF images are allowed"
        )
      );
    }

    cb(null, true);
  },
});

// Delete one uploaded image
export async function deleteUploadedFile(
  fileName: string | null | undefined
) {
  if (!fileName) return;

  const filePath = path.join(
    uploadDir,
    path.basename(fileName)
  );

  try {
    await unlink(filePath);
  } catch (error) {
    if (
      (error as NodeJS.ErrnoException).code !== "ENOENT"
    ) {
      throw error;
    }
  }
}

// Delete multiple uploaded images
export async function deleteUploadedFiles(
  fileNames: (string | null | undefined)[]
) {
  await Promise.all(
    fileNames.map((fileName) =>
      deleteUploadedFile(fileName)
    )
  );
}
