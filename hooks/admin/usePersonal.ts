"use client";

import { useState, useEffect } from "react";
import { getSection, updateEntry, updatePaths } from "@/lib/admin/db";
import { logger } from "@/lib/admin/logger";
import type { CodingProfile, PersonalConfig } from "@/types/portfolio";

export function usePersonal() {
  const [data, setData] = useState<PersonalConfig | null>(null);
  const [codingProfiles, setCodingProfiles] = useState<Record<string, CodingProfile>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setIsLoading(true);
    getSection("personal")
      .then((personal) => {
        setData(personal);
        setCodingProfiles(personal.coding_profiles ?? {});
      })
      .catch((err: unknown) => {
        logger.error("Failed to load personal", err);
        setError(err instanceof Error ? err : new Error("Unknown error"));
      })
      .finally(() => setIsLoading(false));
  }, []);

  /** Saves the form's own fields; the coding profiles have a save button of their own. */
  async function save(values: Omit<PersonalConfig, "coding_profiles">): Promise<void> {
    await updatePaths(
      Object.fromEntries(Object.entries(values).map(([key, value]) => [`personal/${key}`, value])),
    );
    setData({ ...values, coding_profiles: codingProfiles });
  }

  async function saveCodingProfiles(profiles: Record<string, CodingProfile>): Promise<void> {
    await updateEntry("personal", "coding_profiles", profiles);
    setCodingProfiles(profiles);
  }

  return { data, codingProfiles, isLoading, error, save, saveCodingProfiles };
}
