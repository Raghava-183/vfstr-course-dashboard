"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { saveVideo, addVideo, deleteVideo, replaceTopics, deleteStudent, saveHandbook, saveToolDocs } from "@/lib/db";

export type SaveState = { ok?: boolean; error?: string; savedAt?: number };

async function assertAdmin() {
  const user = await getSession();
  if (!user || user.role !== "admin") throw new Error("Not authorised");
  return user;
}

/** Saves a video's link, title, description and its whole topic list in one go. */
export async function saveVideoAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  try {
    await assertAdmin();
  } catch {
    return { error: "Your session expired. Sign in again." };
  }

  const videoId = Number(formData.get("videoId"));
  const title = String(formData.get("title") ?? "").trim();
  const rawUrl = String(formData.get("url") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!Number.isFinite(videoId)) return { error: "Invalid video." };

  if (rawUrl && !/^https?:\/\//i.test(rawUrl)) {
    return { error: "The video link must start with http:// or https://" };
  }

  const labels = formData.getAll("topicLabel").map(String);
  const tools = formData.getAll("topicTool").map(String);
  const topics = labels
    .map((label, i) => ({ label, tool: tools[i] ?? "" }))
    .filter((t) => t.label.trim().length > 0);

  try {
    await saveVideo(videoId, title || "Untitled video", rawUrl || null, description);
    await replaceTopics(videoId, topics);
  } catch {
    return { error: "Could not save. Check the database connection." };
  }

  revalidatePath("/admin");
  revalidatePath("/subject", "layout");
  return { ok: true, savedAt: Date.now() };
}

export async function addVideoAction(formData: FormData) {
  await assertAdmin();
  const unitId = Number(formData.get("unitId"));
  const unitNumber = String(formData.get("unitNumber") ?? "");
  if (!Number.isFinite(unitId)) return;
  await addVideo(unitId, `Unit ${unitNumber} — Additional video`);
  revalidatePath("/admin");
  revalidatePath("/subject", "layout");
}

export async function deleteVideoAction(formData: FormData) {
  await assertAdmin();
  const videoId = Number(formData.get("videoId"));
  if (!Number.isFinite(videoId)) return;
  await deleteVideo(videoId);
  revalidatePath("/admin");
  revalidatePath("/subject", "layout");
}

export async function deleteStudentAction(formData: FormData) {
  await assertAdmin();
  const id = Number(formData.get("studentId"));
  if (!Number.isFinite(id)) return;
  await deleteStudent(id);
  revalidatePath("/admin");
}

/** Saves the handbook link shown as a floating button to students. */
export async function saveHandbookAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  try {
    await assertAdmin();
  } catch {
    return { error: "Your session expired. Sign in again." };
  }

  const subjectId = Number(formData.get("subjectId"));
  const url = String(formData.get("handbookUrl") ?? "").trim();
  const label = String(formData.get("handbookLabel") ?? "").trim();

  if (!Number.isFinite(subjectId)) return { error: "Invalid subject." };
  if (url && !/^https?:\/\//i.test(url)) {
    return { error: "The handbook link must start with http:// or https://" };
  }

  try {
    await saveHandbook(subjectId, url || null, label);
  } catch {
    return { error: "Could not save. Check the database connection." };
  }

  revalidatePath("/admin");
  revalidatePath("/subject", "layout");
  revalidatePath("/dashboard");
  return { ok: true, savedAt: Date.now() };
}

/** Saves the infographic title and image link for every tool in one unit. */
export async function saveToolDocsAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  try {
    await assertAdmin();
  } catch {
    return { error: "Your session expired. Sign in again." };
  }

  const ids = formData.getAll("docId").map((v) => Number(v));
  const titles = formData.getAll("docTitle").map(String);
  const urls = formData.getAll("docUrl").map(String);
  const captions = formData.getAll("docCaption").map(String);

  const rows = ids
    .map((id, i) => ({
      id,
      title: (titles[i] ?? "").trim(),
      imageUrl: (urls[i] ?? "").trim() || null,
      caption: (captions[i] ?? "").trim(),
    }))
    .filter((r) => Number.isFinite(r.id));

  const bad = rows.find((r) => r.imageUrl && !/^https?:\/\//i.test(r.imageUrl));
  if (bad) return { error: `The link for "${bad.title}" must start with http:// or https://` };

  try {
    await saveToolDocs(rows);
  } catch {
    return { error: "Could not save. Check the database connection." };
  }

  revalidatePath("/admin");
  revalidatePath("/subject", "layout");
  return { ok: true, savedAt: Date.now() };
}
