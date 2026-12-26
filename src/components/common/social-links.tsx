import React from 'react';
import { Button, Tooltip, Link } from '@heroui/react';
import {
  DiscordIcon,
  OsuIcon,
  SheetIcon,
  TwitchIcon,
  YouTubeIcon,
} from '@components/icons';
import clsx from 'clsx';
import { siteConfig } from '@config/site';
import { useTournamentStatus } from '@context/tournament-status-context';

type SocialLinkKey =
  | 'discord'
  | 'forum_thread'
  | 'spreadsheet'
  | 'twitch'
  | 'youtube';

type SocialLinksProps = {
  className?: string;
  size?: 'sm' | 'md';
  gap?: number;
  links?: Partial<Record<SocialLinkKey, string>>;
};

const DEFAULT_ORDER: SocialLinkKey[] = [
  'discord',
  'forum_thread',
  'spreadsheet',
  'twitch',
  'youtube',
];

const ICONS: Record<SocialLinkKey, React.ReactNode> = {
  discord: <DiscordIcon className="text-[18px]" />,
  twitch: <TwitchIcon className="text-[18px]" />,
  youtube: <YouTubeIcon className="text-[18px]" />,
  forum_thread: <OsuIcon className="text-[18px]" size={22} />,
  spreadsheet: <SheetIcon className="text-[18px]" />,
};

const LABELS: Record<SocialLinkKey, string> = {
  discord: 'Discord',
  twitch: 'Twitch',
  youtube: 'YouTube',
  forum_thread: 'Forum Thread',
  spreadsheet: 'Spreadsheet',
};

export const SocialLinks: React.FC<SocialLinksProps> = ({
  className,
  size = 'sm',
  gap = 2,
  links,
}) => {
  const { tournament } = useTournamentStatus();
  const defaultLinks: Partial<Record<SocialLinkKey, string>> = {
    ...siteConfig.socials,
    forum_thread: tournament?.forumThreadUrl ?? undefined,
    spreadsheet: tournament?.spreadsheetUrl ?? undefined,
  };
  const resolvedLinks = links ?? defaultLinks;
  const entries = DEFAULT_ORDER.map(
    (key) => [key, resolvedLinks[key]] as const
  ).filter(([, href]) => !!href);

  if (!entries.length) return null;

  return (
    <div className={clsx('flex items-center', `gap-${gap}`, className)}>
      {entries.map(([key, href]) => (
        <Tooltip
          key={key}
          showArrow
          content={LABELS[key]}
          delay={200}
          placement="bottom"
        >
          <Button
            isIconOnly
            aria-label={LABELS[key]}
            as={Link}
            className="p-0 text-default-700"
            href={href!}
            radius="full"
            rel="noopener noreferrer"
            size={size}
            target="_blank"
            variant="light"
          >
            {ICONS[key]}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
};
