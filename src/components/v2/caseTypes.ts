import type { ReactNode } from "react";

/* Shapes shared by the v2 case study page and the hand-written studies it renders. */

/* One step inside a chapter row: text in the right column, visuals across the row. */
export type CaseSegment = {
  label?: string; // small heading in the left column, under the chapter title
  body?: ReactNode;
  wide?: ReactNode;
};

export type CaseChapter = {
  id: string;
  title: string;
  segments: CaseSegment[];
  outcome?: boolean; // the dark panel near the end
  dark?: boolean; // a full dark band for content styled for a dark page
  bare?: boolean; // the content prints its own heading, so the row hides its title
};

/* A study written by hand instead of from data/projects.ts blocks. */
export type CustomStudy = {
  chapters: CaseChapter[];
  links?: { text: string; url: string }[]; // extra buttons under the summary
};
