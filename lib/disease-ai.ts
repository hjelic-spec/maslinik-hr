import { supabase } from './supabase';

export interface DiseaseAnalysisResult {
  disease_detected: boolean;
  disease_key: string;
  disease_name: string;
  confidence: number;
  symptoms: string;
  recommendation: string;
  severity: 'low' | 'medium' | 'high';
}

export async function analyzeDisease(
  imageBase64: string,
  mediaType: string,
): Promise<DiseaseAnalysisResult> {
  const { data, error } = await supabase.functions.invoke('analyze-disease', {
    body: { image_base64: imageBase64, media_type: mediaType },
  });

  if (error) throw new Error(error.message || 'Greška pri analizi fotografije');
  return data as DiseaseAnalysisResult;
}

export function imageFileToBase64(file: File): Promise<{ base64: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve({ base64, mediaType: file.type });
    };
    reader.onerror = () => reject(new Error('Greška pri čitanju datoteke'));
    reader.readAsDataURL(file);
  });
}
