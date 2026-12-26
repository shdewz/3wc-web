import { title } from '@components/primitives';
import { Alert, Button, Card, Divider, Switch } from '@heroui/react';
import { useState } from 'react';
import Cookies from 'js-cookie';
import { UserCard } from '@components/common/user-card';
import { ConfirmActionButton } from '@components/common/confirm-button';
import { useAuth } from '@context/auth-context';
import { DiscordLinkAction } from '@components/account/discord-unlink-action';
import { useNavigate } from 'react-router-dom';
import { useTournamentStatus } from '@context/tournament-status-context';

export const RegisterPage = () => {
  const { user, refresh } = useAuth();
  const { tournament } = useTournamentStatus();
  const navigate = useNavigate();

  const [wantsCaptain, setWantsCaptain] = useState(
    user?.wants_captain ?? false
  );
  const [readRules, setReadRules] = useState(false);

  const rank = user?.global_rank ?? 0;
  const isRankInRange = rank >= 100 && rank <= 999;

  const discordLinked = Boolean(user?.discord_id);
  const canSubmit = Boolean(user) && readRules && discordLinked;
  const csrf = Cookies.get('csrf_token') ?? '';

  const unregister = async () => {
    const csrf = Cookies.get('csrf_token') ?? '';
    const slug = tournament
      ? `?slug=${encodeURIComponent(tournament.slug)}`
      : '';
    const resp = await fetch(`/api/unregister${slug}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrf,
      },
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => 'Unknown error');

      throw new Error(text);
    }

    await refresh();
    navigate('/', { replace: true });
  };

  return (
    <section className="flex flex-col items-start justify-center gap-4 pb-8 sm:py-8 w-2xl">
      <div className="inline-block w-full text-left justify-center">
        {user?.registered ? (
          <>
            <span className={title()}>Modify your registration</span>
          </>
        ) : (
          <>
            <span className={title()}>Register for </span>
            <span className={title({ color: 'green' })}>
              {tournament?.shortName ?? tournament?.name ?? '3WC'}
            </span>
          </>
        )}

        <Card className="p-3 mt-6 w-full flex flex-col gap-3 items-center">
          <form
            noValidate
            action={`/api/register${tournament ? `?slug=${encodeURIComponent(tournament.slug)}` : ''}`}
            className="flex flex-col gap-3 w-full"
            method="post"
          >
            <UserCard
              discord={{
                id: user?.discord_id ?? null,
                username: user?.discord_username ?? null,
                avatar: user?.discord_avatar_url ?? null,
              }}
              discordAction={<DiscordLinkAction />}
              locale="en"
              osu={{
                user_id: user?.user_id,
                username: user?.username,
                avatar_url: user?.avatar_url ?? null,
                global_rank: user?.global_rank ?? null,
                country_code: user?.country_code ?? null,
              }}
            />

            {!discordLinked && (
              <Alert
                title="You need to link your Discord account to register."
                variant="flat"
              />
            )}

            {Boolean(rank) && !isRankInRange && (
              <Alert
                color="warning"
                description="Don't worry, you can still register. If you are still outside the rank range when registrations close, your registration will be removed."
                title="You are not in the rank range!"
                variant="flat"
              />
            )}

            <Divider className="my-3" />
            <Switch
              color="primary"
              isSelected={wantsCaptain}
              onValueChange={setWantsCaptain}
            >
              I am ok with being a captain
            </Switch>
            <Switch
              color="primary"
              isSelected={readRules}
              onValueChange={setReadRules}
            >
              I have read the rules
            </Switch>

            <input name="csrf_token" type="hidden" value={csrf} />
            <input
              name="wants_captain"
              type="hidden"
              value={wantsCaptain ? 'true' : 'false'}
            />
            <input
              name="read_rules"
              type="hidden"
              value={readRules ? 'true' : 'false'}
            />

            <Divider className="my-3" />

            <Button
              className="w-full font-bold"
              color="primary"
              isDisabled={!canSubmit}
              type="submit"
            >
              {user?.registered ? 'Update registration' : 'Register!'}
            </Button>
            {user?.registered && (
              <ConfirmActionButton
                className="w-full font-bold"
                color="danger"
                confirmColor="danger"
                confirmText="Remove"
                description={
                  <>
                    This will remove your registration for{' '}
                    {tournament?.shortName ??
                      tournament?.name ??
                      'the tournament'}
                    .
                    <br />
                    <span className="text-sm text-default-500">
                      You can re-register later by re-opening the registration
                      page if the registration period is still open.
                    </span>
                  </>
                }
                title="Remove registration?"
                variant="flat"
                onConfirm={unregister}
              >
                Remove registration
              </ConfirmActionButton>
            )}
          </form>
        </Card>
      </div>
    </section>
  );
};
