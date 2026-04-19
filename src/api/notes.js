import { getAppClient } from '../config/supabase.js';

function createUuid() {
  if (typeof crypto?.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0'));

  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join(''),
  ].join('-');
}

export async function listNotes() {
  return getAppClient()
    .from('notes')
    .select('id, title, content, is_shared, share_token, created_at, updated_at')
    .order('updated_at', { ascending: false });
}

export async function createNote() {
  return getAppClient()
    .from('notes')
    .insert({
      title: 'Untitled note',
      content: '',
    })
    .select('id, title, content, is_shared, share_token, created_at, updated_at')
    .single();
}

export async function updateNote(noteId, values) {
  return getAppClient()
    .from('notes')
    .update({
      title: values.title,
      content: values.content,
    })
    .eq('id', noteId)
    .select('id, title, content, is_shared, share_token, created_at, updated_at')
    .single();
}

export async function deleteNote(noteId) {
  return getAppClient()
    .from('notes')
    .delete()
    .eq('id', noteId);
}

export async function enableShare(noteId) {
  return getAppClient()
    .from('notes')
    .update({
      is_shared: true,
      share_token: createUuid(),
    })
    .eq('id', noteId)
    .select('id, title, content, is_shared, share_token, created_at, updated_at')
    .single();
}

export async function disableShare(noteId) {
  return getAppClient()
    .from('notes')
    .update({
      is_shared: false,
      share_token: null,
    })
    .eq('id', noteId)
    .select('id, title, content, is_shared, share_token, created_at, updated_at')
    .single();
}

export async function fetchSharedNote(shareToken) {
  const { data, error } = await getAppClient().rpc('public_note', {
    p_share_token: shareToken,
  });

  if (error) {
    return { data: null, error };
  }

  return {
    data: Array.isArray(data) ? data[0] || null : data || null,
    error: null,
  };
}