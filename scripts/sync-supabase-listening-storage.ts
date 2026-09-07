import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export async function syncSupabaseListeningStorage(): Promise<{
  success: boolean;
  message: string;
  actionsPerformed: string[];
}> {
  const actionsPerformed: string[] = [];
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.SUPABASE_URL || "https://khglrnxrjregrqjlcwib.supabase.co";

  if (!serviceRoleKey) {
    const msg = "SUPABASE_SERVICE_ROLE_KEY is not set in environment. Skipping Supabase bucket sync. Server will serve tests from server-side secure storage.";
    console.log(`[Supabase Storage] ${msg}`);
    return { success: false, message: msg, actionsPerformed };
  }

  try {
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });

    // 1. Check / Create private bucket 'ptc-listening'
    const { data: buckets, error: listError } = await adminClient.storage.listBuckets();
    if (listError) {
      throw new Error(`Failed to list Supabase buckets: ${listError.message}`);
    }

    const targetBucketName = "ptc-listening";
    const bucketExists = buckets?.some(b => b.name === targetBucketName);

    if (!bucketExists) {
      const { error: createError } = await adminClient.storage.createBucket(targetBucketName, {
        public: false,
        fileSizeLimit: 10485760 // 10MB
      });
      if (createError) {
        throw new Error(`Failed to create private bucket '${targetBucketName}': ${createError.message}`);
      }
      actionsPerformed.push(`Created private Supabase bucket: '${targetBucketName}' (public: false)`);
      console.log(`[Supabase Storage] Created private bucket: '${targetBucketName}'`);
    } else {
      // Ensure existing bucket is set to private
      try {
        await adminClient.storage.updateBucket(targetBucketName, { public: false });
        actionsPerformed.push(`Ensured bucket '${targetBucketName}' is strictly private (public: false)`);
      } catch (updErr) {
        // Ignore if already configured
      }
    }

    // 2. Upload the 10 listening test HTML files to private 'ptc-listening' bucket
    const secureDir = path.join(process.cwd(), "secure_storage", "listening");
    for (let i = 1; i <= 10; i++) {
      const padNum = i < 10 ? `0${i}` : `${i}`;
      const fileName = `Test-${padNum}.html`;
      const filePath = path.join(secureDir, fileName);

      if (fs.existsSync(filePath)) {
        const fileContent = fs.readFileSync(filePath);
        const { error: uploadErr } = await adminClient.storage
          .from(targetBucketName)
          .upload(fileName, fileContent, {
            contentType: "text/html; charset=utf-8",
            upsert: true
          });

        if (uploadErr) {
          console.warn(`[Supabase Storage] Notice uploading ${fileName}:`, uploadErr.message);
        } else {
          actionsPerformed.push(`Uploaded '${fileName}' to private bucket '${targetBucketName}'`);
        }

        // Also upload alternative naming variations if needed
        if (i === 9 || i === 10) {
          const altName = `TEST-${i}.html`;
          await adminClient.storage
            .from(targetBucketName)
            .upload(altName, fileContent, {
              contentType: "text/html; charset=utf-8",
              upsert: true
            });
        }
      }
    }

    // 3. Delete the exposed listening test files from the public 'PTC IELTS' bucket
    const publicBucket = "PTC IELTS";
    const filesToDelete = [
      "ADV LISTENING/Test-01.html",
      "ADV LISTENING/Test-02.html",
      "ADV LISTENING/Test-03.html",
      "ADV LISTENING/Test-04.html",
      "ADV LISTENING/Test-05.html",
      "ADV LISTENING/Test-06.html",
      "ADV LISTENING/Test-07.html",
      "ADV LISTENING/Test-08.html",
      "ADV LISTENING/Test-09.html",
      "ADV LISTENING/Test-10.html",
      "ADV LISTENING/TEST-9.html",
      "ADV LISTENING/TEST-10.html",
      "ADV LISTENING/TEST-09.html"
    ];

    const { data: deleteData, error: deleteErr } = await adminClient.storage
      .from(publicBucket)
      .remove(filesToDelete);

    if (deleteErr) {
      console.warn(`[Supabase Storage] Notice deleting files from '${publicBucket}':`, deleteErr.message);
    } else {
      actionsPerformed.push(`Deleted exposed tests from '${publicBucket}': ${filesToDelete.join(", ")}`);
      console.log(`[Supabase Storage] Deleted exposed files from public bucket:`, deleteData);
    }

    return {
      success: true,
      message: `Successfully synchronized private listening tests to Supabase bucket '${targetBucketName}'.`,
      actionsPerformed
    };
  } catch (err: any) {
    console.error("[Supabase Storage Sync Error]:", err);
    return {
      success: false,
      message: err.message || "Unknown error during storage sync",
      actionsPerformed
    };
  }
}

// If executed directly via CLI
if (process.argv[1] && process.argv[1].endsWith("sync-supabase-listening-storage.ts")) {
  syncSupabaseListeningStorage().then(res => {
    console.log("Result:", res);
  });
}
