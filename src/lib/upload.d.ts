import multer from "multer";
export declare const upload: multer.Multer;
export declare function deleteUploadedFile(fileName: string | null | undefined): Promise<void>;
export declare function deleteUploadedFiles(fileNames: (string | null | undefined)[]): Promise<void>;
//# sourceMappingURL=upload.d.ts.map