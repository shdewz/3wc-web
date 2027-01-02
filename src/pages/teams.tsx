import { Card, Tab, Tabs, Avatar, Alert, Link, Switch } from '@heroui/react';
import { title } from '@components/primitives';
import { useCallback, useEffect, useState } from 'react';
import { SortableTable, Column } from '@components/common/sortable-table';
import { CountryDisplay } from '@components/common/country-display';
import { Flag } from '@components/common/flag';
import { useTournamentStatus } from '@context/tournament-status-context';

type Registration = {
  user_id: number;
  username: string;
  discord_id: string | null;
  discord_username: string | null;
  country_code: string;
  global_rank: number;
  avatar_url: string | null;
};

export const TeamsPage = () => {
  const { tournament } = useTournamentStatus();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [showAllRegistrations, setShowAllRegistrations] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const columns: Column<Registration>[] = [
    {
      key: 'username',
      label: 'Username',
      allowSorting: true,
    },
    {
      key: 'discord_username',
      label: 'Discord',
      allowSorting: true,
      className: 'hidden sm:table-cell',
    },
    {
      key: 'country_code',
      label: 'Country',
      allowSorting: true,
    },
    {
      key: 'global_rank',
      label: 'Rank',
      allowSorting: true,
      align: 'end',
    },
  ];

  useEffect(() => {
    const controller = new AbortController();

    const fetchRegistrations = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const onlyValid = !showAllRegistrations;
        const response = await fetch(
          `/api/registrations?onlyValid=${onlyValid}${tournament ? `&slug=${encodeURIComponent(tournament.slug)}` : ''}`,
          { signal: controller.signal }
        );

        if (response.ok) {
          const data = await response.json();

          setRegistrations(data);
        } else {
          setError('Failed to fetch registrations');
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Failed to fetch registrations');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchRegistrations();

    return () => controller.abort();
  }, [showAllRegistrations, tournament]);

  const tabContent = (title: string, content: React.ReactNode) => {
    return (
      <Card className="p-3 sm:p-6 flex flex-col gap-3">
        <h1 className="text-base sm:text-lg font-semibold">{title}</h1>
        {content}
      </Card>
    );
  };

  const renderCell = useCallback(
    (item: Registration, columnKey: keyof Registration, value: any) => {
      switch (columnKey) {
        case 'username':
          return (
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <Avatar
                isBordered
                showFallback
                className="m-0.5 h-5 w-5 shrink-0 sm:m-0 sm:h-8 sm:w-8"
                color="default"
                name={item.username ?? undefined}
                size="sm"
                src={item.avatar_url ?? undefined}
              />
              <Link
                isExternal
                className="text-foreground hover:underline text-sm"
                href={`https://osu.ppy.sh/users/${item.user_id}`}
              >
                {value}
              </Link>
            </div>
          );
        case 'discord_username':
          return <span className="block">@{value ?? 'N/A'}</span>;
        case 'country_code':
          return (
            <>
              <span className="sm:hidden">
                <Flag countryCode={value} size="1.1em" />
              </span>
              <span className="hidden sm:inline-flex">
                <CountryDisplay countryCode={value} />
              </span>
            </>
          );
        case 'global_rank':
          return `#${value.toLocaleString()}`;
        default:
          return value;
      }
    },
    []
  );

  return (
    <section className="flex flex-col items-start justify-center gap-4 pb-8 sm:py-8 w-full">
      <div className="inline-block w-full text-left justify-center">
        <span className={title()}>Teams</span>

        <div className="mt-6 flex flex-col w-full">
          <Tabs disabledKeys={['teams']} variant="solid">
            <Tab key="teams" title="Teams">
              {tabContent('Teams', '')}
            </Tab>
            <Tab key="registrations" title="Registrations">
              {tabContent(
                'Individual registrations',
                <>
                  <Switch
                    color="primary"
                    isSelected={showAllRegistrations}
                    size="sm"
                    onValueChange={setShowAllRegistrations}
                  >
                    Show registrations out of range
                  </Switch>
                  {error && (
                    <Alert
                      color="danger"
                      description={error}
                      title="Error loading registrations"
                      variant="flat"
                    />
                  )}
                  {!error && (
                    <SortableTable
                      columns={columns}
                      defaultSortDescriptor={{
                        column: 'global_rank',
                        direction: 'ascending',
                      }}
                      getRowKey={(p) => `${p.user_id}`}
                      isLoading={isLoading}
                      items={registrations}
                      numericKeys={['global_rank']}
                      renderCell={renderCell}
                    />
                  )}
                </>
              )}
            </Tab>
          </Tabs>
        </div>
      </div>
    </section>
  );
};
