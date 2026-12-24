"use client";

import { useEffect } from "react";
import { mountPublicExperience } from "@/lib/public/experience";

const PUBLIC_BODY_CLASSES = [
  "home",
  "wp-singular",
  "page-template-default",
  "page",
  "page-id-5",
  "wp-embed-responsive",
  "wp-theme-emg-topas",
];

export function PublicExperienceClient() {
  useEffect(() => {
    document.body.classList.add(...PUBLIC_BODY_CLASSES);
    const cleanup = mountPublicExperience();
    return () => {
      cleanup();
      document.body.classList.remove(...PUBLIC_BODY_CLASSES);
    };
  }, []);

  return null;
}
