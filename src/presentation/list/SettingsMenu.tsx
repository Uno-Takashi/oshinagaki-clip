import { SettingsIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMessages } from "@/components/useMessages";
import { LANGUAGES, type Settings, THEMES } from "@/domain/settings";

interface Props {
  settings: Settings;
  onChange: (change: Partial<Settings>) => void;
}

const LANGUAGE_OPTIONS = Object.entries(LANGUAGES) as [keyof typeof LANGUAGES, string][];

export function SettingsMenu({ settings, onChange }: Props) {
  const t = useMessages();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t.settings.title}
            title={t.settings.title}
          />
        }
      >
        <SettingsIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t.settings.theme}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            aria-label={t.settings.theme}
            value={settings.theme}
            onValueChange={(theme: Settings["theme"]) => onChange({ theme })}
          >
            {THEMES.map((theme) => (
              <DropdownMenuRadioItem key={theme} value={theme}>
                {t.settings.themes[theme]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t.settings.language}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            aria-label={t.settings.language}
            value={settings.language}
            onValueChange={(language: Settings["language"]) => onChange({ language })}
          >
            <DropdownMenuRadioItem value="auto">{t.settings.auto}</DropdownMenuRadioItem>
            {LANGUAGE_OPTIONS.map(([language, name]) => (
              <DropdownMenuRadioItem key={language} value={language} lang={language}>
                {name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
