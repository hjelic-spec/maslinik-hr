export async function enqueuePhoto(
  _localUri: string,
  _tableName: string,
  _recordId: string,
  _storagePath: string,
) {
  // no-op on web
}

export async function getPendingPhotoCount(): Promise<number> {
  return 0;
}

export async function uploadPendingPhotos(): Promise<{ uploaded: number; failed: number }> {
  return { uploaded: 0, failed: 0 };
}

export async function cleanUploadedPhotos(_olderThanDays: number = 7): Promise<number> {
  return 0;
}
