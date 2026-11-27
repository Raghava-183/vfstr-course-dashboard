"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { setWatched } from "@/lib/db";

export async function toggleWatched(videoId: number, watched: boolean, path: string) {
  const user = await getSession();
  if (!user) return { ok: false };
  await setWatched(user.id, videoId, watched);
  revalidatePath(path);
  return { ok: true };
}
