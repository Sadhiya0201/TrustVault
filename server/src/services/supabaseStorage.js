import { createClient } from "@supabase/supabase-js";

const BUCKET_NAME = "trustvault-documents";

let supabaseClient;

function getSupabaseClient() {
  if (supabaseClient) {
    return supabaseClient;
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "Supabase Storage is not configured. Check SUPABASE_URL and SUPABASE_SECRET_KEY."
    );
  }

  supabaseClient = createClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return supabaseClient;
}

export async function uploadStoredDocument(storageKey, fileBuffer, mimeType) {
  const { data, error } = await getSupabaseClient()
    .storage
    .from(BUCKET_NAME)
    .upload(storageKey, fileBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase upload failed: ${error.message}`);
  }

  return data;
}

export async function downloadStoredDocument(storageKey) {
  const { data, error } = await getSupabaseClient()
    .storage
    .from(BUCKET_NAME)
    .download(storageKey);

  if (error) {
    if (error.message?.toLowerCase().includes("not found")) {
      const notFoundError = new Error("Stored document not found.");
      notFoundError.code = "STORAGE_OBJECT_NOT_FOUND";
      throw notFoundError;
    }

    throw new Error(`Supabase download failed: ${error.message}`);
  }

  if (!data) {
    const notFoundError = new Error("Stored document not found.");
    notFoundError.code = "STORAGE_OBJECT_NOT_FOUND";
    throw notFoundError;
  }

  return Buffer.from(await data.arrayBuffer());
}

export async function removeStoredDocument(storageKey) {
  const { data, error } = await getSupabaseClient()
    .storage
    .from(BUCKET_NAME)
    .remove([storageKey]);

  if (error) {
    throw new Error(`Supabase cleanup failed: ${error.message}`);
  }

  return data;
}
