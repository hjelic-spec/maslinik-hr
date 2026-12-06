import { getDatabase } from './offline-db';
import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system';

type QueuedPhoto = {
  id: number;
  local_uri: string;
  table_name: string;
  record_id: string;
  storage_path: string;
  created_at: string;
  uploaded: number;
  error: string | null;
};

export async function enqueuePhoto(
  localUri: string,
  tableName: string,
  recordId: string,
  storagePath: string,
) {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO photo_queue (local_uri, table_name, record_id, storage_path) VALUES (?, ?, ?, ?)',
    localUri, tableName, recordId, storagePath,
  );
}

export async function getPendingPhotoCount(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM photo_queue WHERE uploaded = 0',
  );
  return result?.count ?? 0;
}

export async function uploadPendingPhotos(): Promise<{ uploaded: number; failed: number }> {
  const db = await getDatabase();
  const photos = await db.getAllAsync<QueuedPhoto>(
    'SELECT * FROM photo_queue WHERE uploaded = 0 ORDER BY created_at ASC LIMIT 10',
  );

  let uploaded = 0;
  let failed = 0;

  for (const photo of photos) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(photo.local_uri);
      if (!fileInfo.exists) {
        await db.runAsync(
          'UPDATE photo_queue SET uploaded = 1, error = ? WHERE id = ?',
          'File not found', photo.id,
        );
        failed++;
        continue;
      }

      const base64 = await FileSystem.readAsStringAsync(photo.local_uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

      const { error } = await supabase.storage
        .from('photos')
        .upload(photo.storage_path, bytes, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (error) throw error;

      await db.runAsync('UPDATE photo_queue SET uploaded = 1 WHERE id = ?', photo.id);
      uploaded++;
    } catch (e: any) {
      await db.runAsync(
        'UPDATE photo_queue SET error = ? WHERE id = ?',
        e.message || 'Upload failed', photo.id,
      );
      failed++;
    }
  }

  return { uploaded, failed };
}

export async function cleanUploadedPhotos(olderThanDays: number = 7): Promise<number> {
  const db = await getDatabase();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - olderThanDays);

  const old = await db.getAllAsync<QueuedPhoto>(
    'SELECT * FROM photo_queue WHERE uploaded = 1 AND created_at < ?',
    cutoff.toISOString(),
  );

  for (const photo of old) {
    try {
      const info = await FileSystem.getInfoAsync(photo.local_uri);
      if (info.exists) {
        await FileSystem.deleteAsync(photo.local_uri, { idempotent: true });
      }
    } catch {
      // ignore cleanup errors
    }
  }

  const result = await db.runAsync(
    'DELETE FROM photo_queue WHERE uploaded = 1 AND created_at < ?',
    cutoff.toISOString(),
  );

  return result.changes;
}
