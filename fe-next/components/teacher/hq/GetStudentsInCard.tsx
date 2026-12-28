"use client";

import { NB_BLOCK, NB_SMALL } from "../nb/nbStyles";

export interface HqClassroom {
  created_at?: string;
  id: string;
  name: string;
  join_code: string;
  member_count?: number;
}
