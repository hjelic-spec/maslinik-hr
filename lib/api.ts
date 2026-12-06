import { supabase } from './supabase';
import type { Grove, Tree, TreePhoto } from './types';

export async function getUserOrganizationId(): Promise<string | null> {
  const { data } = await supabase
    .from('organization_members')
    .select('organization_id')
    .limit(1)
    .single();
  return data?.organization_id ?? null;
}

export async function fetchGroves(organizationId: string) {
  const { data, error } = await supabase
    .from('groves')
    .select('*, trees(count)')
    .eq('organization_id', organizationId)
    .order('name');

  if (error) throw error;

  return (data ?? []).map((g: any) => ({
    ...g,
    trees_count: g.trees?.[0]?.count ?? 0,
  })) as Grove[];
}

export async function fetchGrove(groveId: string) {
  const { data, error } = await supabase
    .from('groves')
    .select('*')
    .eq('id', groveId)
    .single();

  if (error) throw error;
  return data as Grove;
}

export async function createGrove(grove: Partial<Grove>) {
  const { data, error } = await supabase
    .from('groves')
    .insert(grove)
    .select()
    .single();

  if (error) throw error;
  return data as Grove;
}

export async function updateGrove(id: string, updates: Partial<Grove>) {
  const { data, error } = await supabase
    .from('groves')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Grove;
}

export async function deleteGrove(id: string) {
  const { error } = await supabase.from('groves').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchTrees(groveId: string) {
  const { data, error } = await supabase
    .from('trees')
    .select('*')
    .eq('grove_id', groveId)
    .order('row_number', { ascending: true })
    .order('tree_number', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Tree[];
}

export async function fetchTree(treeId: string) {
  const { data, error } = await supabase
    .from('trees')
    .select('*')
    .eq('id', treeId)
    .single();

  if (error) throw error;
  return data as Tree;
}

export async function createTree(tree: Partial<Tree>) {
  const { data, error } = await supabase
    .from('trees')
    .insert(tree)
    .select()
    .single();

  if (error) throw error;
  return data as Tree;
}

export async function updateTree(id: string, updates: Partial<Tree>) {
  const { data, error } = await supabase
    .from('trees')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Tree;
}

export async function deleteTree(id: string) {
  const { error } = await supabase.from('trees').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchTreePhotos(treeId: string) {
  const { data, error } = await supabase
    .from('tree_photos')
    .select('*')
    .eq('tree_id', treeId)
    .order('taken_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as TreePhoto[];
}

export async function uploadTreePhoto(
  organizationId: string,
  treeId: string,
  uri: string,
  photoType: TreePhoto['photo_type'] = 'general',
) {
  const fileName = `${organizationId}/${treeId}/${Date.now()}.jpg`;

  const response = await fetch(uri);
  const blob = await response.blob();

  const { error: uploadError } = await supabase.storage
    .from('tree-photos')
    .upload(fileName, blob, { contentType: 'image/jpeg' });

  if (uploadError) throw uploadError;

  const { data, error } = await supabase
    .from('tree_photos')
    .insert({
      organization_id: organizationId,
      tree_id: treeId,
      storage_path: fileName,
      photo_type: photoType,
    })
    .select()
    .single();

  if (error) throw error;
  return data as TreePhoto;
}
