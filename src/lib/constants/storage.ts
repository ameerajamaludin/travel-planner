/** Shared Document Storage Limits & Quotas per Trip */
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per-file limit
export const MAX_TRIP_STORAGE_BYTES = 20 * 1024 * 1024; // 20 MB cumulative limit per trip
export const MAX_FILE_SIZE_MB = 5;
export const MAX_TRIP_STORAGE_MB = 20;

export const ALLOWED_DOCUMENT_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
export const ALLOWED_DOCUMENT_MIMES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
