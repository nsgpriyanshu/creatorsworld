"use client";

import { useEffect, useState } from "react";
import { Laptop, MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@repo/ui/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function cycleTheme() {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  }

  const label = !mounted
    ? "Theme follows system setting"
    : theme === "light"
      ? "Switch to dark mode"
      : theme === "dark"
        ? "Use system theme"
        : "Switch to light mode";

  return (
    <Button
      aria-label={label}
      className="rounded-full"
      onClick={cycleTheme}
      size="icon"
      type="button"
      variant="outline"
    >
      {!mounted || theme === "system" ? (
        <Laptop aria-hidden="true" />
      ) : theme === "light" ? (
        <SunMedium aria-hidden="true" />
      ) : (
        <MoonStar aria-hidden="true" />
      )}
    </Button>
  );
}
