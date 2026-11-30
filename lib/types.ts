export type Role = "admin" | "student";

export type SessionUser = {
  id: number;
  username: string;
  fullName: string;
  role: Role;
};

export type Topic = {
  id: number;
  label: string;
  tool: string;
  sortOrder: number;
};

export type Video = {
  id: number;
  unitId: number;
  title: string;
  url: string | null;
  description: string;
  sortOrder: number;
  topics: Topic[];
  watched?: boolean;
};

export type ToolDoc = {
  id: number;
  tool: string;
  title: string;
  imageUrl: string | null;
  caption: string;
  sortOrder: number;
};

export type Activity = {
  title: string;
  tools: string;
  steps: string[];
  prompt?: string;
  table?: { head: string[]; body: string[][] };
};

export type UnitContent = {
  activities?: Activity[];
  comparison?: { toolA: string; toolB: string; rows: string[][] };
  matrix?: string[][];
};

export type Unit = {
  id: number;
  number: number;
  title: string;
  primaryTools: string[];
  additionalTools: string[];
  objective: string;
  assignment: string;
  application: string;
  content: UnitContent;
  videos: Video[];
  toolDocs: ToolDoc[];
};

export type MethodologyStep = { step: number; title: string; body: string };

export type Subject = {
  id: number;
  slug: string;
  name: string;
  code: string;
  tagline: string;
  accent: string;
  methodology: MethodologyStep[];
  handbookUrl: string | null;
  handbookLabel: string;
};
