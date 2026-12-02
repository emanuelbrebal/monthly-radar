import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { ErrorToast } from '@/components/radar/ErrorToast';
import { RadarHeader } from '@/components/radar/RadarHeader';
import { Tag } from '@/components/radar/Tag';
import { TierMark } from '@/components/radar/TierMark';
import { csrfFetch } from '@/lib/csrf-fetch';
import { notifyError } from '@/lib/notify';
import { dateLabel, money } from '@/lib/radar';
import type { BadgeKind, ContestDto } from '@/types/radar';

type QuarantinedContestDto = ContestDto & {
    quarantine_days: number;
    quarantine_stale: boolean;
    locations: string[];
    salary_note: string | null;
    summary: string[];
    gaps: string[];
};

type QuarantinePageProps = {
    contests: QuarantinedContestDto[];
    staleDays: number;
};

const FIT_KIND: Record<string, BadgeKind> = {
    alto: 'pos',
    médio: 'info',
    medio: 'info',
    baixo: 'neg',
};

function salaryLabel(contest: QuarantinedContestDto): string {
    const min = money(contest.salary_min_cents);
    const max = money(contest.salary_max_cents);

    if (min && max && min !== max) {
        return `${min} a ${max}`;
    }

    return min ?? max ?? contest.salary_note ?? 'salário não informado';
}

function hostOf(url: string): string {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
}

function daysLabel(days: number): string {
    if (days === 0) {
        return 'achado hoje';
    }

    return days === 1 ? 'há 1 dia' : `há ${days} dias`;
}

/**
 * Quarentena — docs/01-modelo-de-dados.md → "Quarentena". Concursos novos que
 * a rodada semanal achou e que ainda não estão na mesa. Cada um mostra por
 * que foi selecionado; aprovar solta na caixa de itens, descartar manda pro
 * arquivo (com motivo opcional). Parados há `staleDays`+ dias ganham destaque.
 */
export default function RadarQuarantine() {
    const { contests, staleDays } = usePage<QuarantinePageProps>().props;
    const [busyId, setBusyId] = useState<number | null>(null);
    const [discardingId, setDiscardingId] = useState<number | null>(null);
    const [reason, setReason] = useState('');

    function reload() {
        router.reload({ only: ['contests', 'quarantineCount'] });
    }

    async function approve(contest: QuarantinedContestDto) {
        setBusyId(contest.id);
        const response = await csrfFetch(
            `/contests/${contest.id}/quarantine/approve`,
            { method: 'POST' },
        );
        setBusyId(null);

        if (!response.ok) {
            const error: { message?: string } = await response
                .json()
                .catch(() => ({}));
            notifyError(error.message ?? 'Não deu pra aprovar. Tenta de novo.');

            return;
        }

        reload();
    }

    async function discard(contest: QuarantinedContestDto) {
        setBusyId(contest.id);
        const response = await csrfFetch(`/contests/${contest.id}/dismiss`, {
            method: 'POST',
            body: JSON.stringify({ reason: reason.trim() || null }),
        });
        setBusyId(null);

        if (!response.ok) {
            const error: { message?: string } = await response
                .json()
                .catch(() => ({}));
            notifyError(
                error.message ?? 'Não deu pra descartar. Tenta de novo.',
            );

            return;
        }

        setDiscardingId(null);
        setReason('');
        reload();
    }

    const staleCount = contests.filter((c) => c.quarantine_stale).length;

    return (
        <>
            <Head title="Quarentena · Radar Mensal" />
            <div className="flex min-h-screen flex-col bg-paper text-ink">
                <RadarHeader title="quarentena" current="quarentena" />

                <main
                    aria-label="Concursos esperando decisão"
                    className="mx-auto w-full max-w-5xl flex-1 p-6"
                >
                    <p className="t-body mb-4 text-muted-fg">
                        Concursos novos que a rodada semanal achou. Nada aqui
                        está na mesa: aprove para levar à caixa de itens ou
                        descarte para mandar ao arquivo.
                        {staleCount > 0 && (
                            <>
                                {' '}
                                <strong className="text-ink">
                                    {staleCount} parado
                                    {staleCount > 1 ? 's' : ''} há {staleDays}+
                                    dias.
                                </strong>
                            </>
                        )}
                    </p>

                    {contests.length === 0 ? (
                        <p className="t-body border border-line-strong py-6 text-center text-muted-fg">
                            Nada em quarentena. A próxima rodada roda no
                            domingo.
                        </p>
                    ) : (
                        <ul className="flex flex-col gap-4">
                            {contests.map((contest) => {
                                const info = contest.quarantine ?? {};
                                const fit = info.fit ?? null;
                                const busy = busyId === contest.id;
                                const discarding = discardingId === contest.id;

                                return (
                                    <li
                                        key={contest.id}
                                        aria-labelledby={`quarantine-${contest.id}`}
                                        className={`surface-card border p-4 ${
                                            contest.quarantine_stale
                                                ? 'border-2 border-ink'
                                                : 'border-line-strong'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h2
                                                id={`quarantine-${contest.id}`}
                                                className="t-title min-w-40 flex-1"
                                            >
                                                {contest.organ_acronym ??
                                                    contest.organ}{' '}
                                                · {contest.year}
                                            </h2>
                                            <TierMark
                                                tier={contest.tier}
                                                variant="chip"
                                            />
                                            {fit && (
                                                <Tag
                                                    label={`fit ${fit}`}
                                                    kind={
                                                        FIT_KIND[
                                                            fit.toLowerCase()
                                                        ] ?? 'neu'
                                                    }
                                                />
                                            )}
                                            {contest.quarantine_stale && (
                                                <Tag
                                                    label="PEDE DECISÃO"
                                                    kind="neg"
                                                />
                                            )}
                                            <span className="t-body text-muted-fg tabular-nums">
                                                {daysLabel(
                                                    contest.quarantine_days,
                                                )}
                                            </span>
                                        </div>

                                        <p className="t-body mt-1">
                                            {contest.title}
                                        </p>

                                        <dl className="t-body mt-3 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
                                            <div className="flex gap-2">
                                                <dt className="text-muted-fg">
                                                    banca
                                                </dt>
                                                <dd>
                                                    {contest.board ??
                                                        'a definir'}
                                                </dd>
                                            </div>
                                            <div className="flex gap-2">
                                                <dt className="text-muted-fg">
                                                    salário
                                                </dt>
                                                <dd>{salaryLabel(contest)}</dd>
                                            </div>
                                            <div className="flex gap-2">
                                                <dt className="text-muted-fg">
                                                    local
                                                </dt>
                                                <dd>
                                                    {contest.nationwide
                                                        ? 'nacional'
                                                        : contest.locations.join(
                                                              ', ',
                                                          ) || 'a definir'}
                                                </dd>
                                            </div>
                                            <div className="flex gap-2">
                                                <dt className="text-muted-fg">
                                                    situação
                                                </dt>
                                                <dd>
                                                    {
                                                        contest.effective_status_label
                                                    }
                                                    {contest.registration_end &&
                                                        ` · inscrição até ${dateLabel(contest.registration_end)}`}
                                                    {contest.exam_date &&
                                                        ` · prova ${dateLabel(contest.exam_date)}`}
                                                </dd>
                                            </div>
                                        </dl>

                                        {(info.why_selected ||
                                            info.fit_reason) && (
                                            <div className="t-body mt-3 border-t border-line pt-3">
                                                {info.why_selected && (
                                                    <p>
                                                        <span className="font-semibold">
                                                            por que entrou:{' '}
                                                        </span>
                                                        {info.why_selected}
                                                    </p>
                                                )}
                                                {info.fit_reason && (
                                                    <p className="mt-1">
                                                        <span className="font-semibold">
                                                            fit:{' '}
                                                        </span>
                                                        {info.fit_reason}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {contest.gaps.length > 0 && (
                                            <p className="t-body mt-2 text-muted-fg">
                                                lacunas:{' '}
                                                {contest.gaps.join(' · ')}
                                            </p>
                                        )}

                                        {(info.sources ?? []).length > 0 && (
                                            <ul className="t-body mt-2 flex flex-wrap gap-x-4 gap-y-1">
                                                {(info.sources ?? []).map(
                                                    (url) => (
                                                        <li key={url}>
                                                            <a
                                                                href={url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="underline underline-offset-2"
                                                            >
                                                                {hostOf(url)} ↗
                                                            </a>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}

                                        <div className="mt-4 flex flex-wrap items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => approve(contest)}
                                                disabled={busy}
                                                className="t-body min-h-7 border border-ink px-3 py-1.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-muted-fg"
                                            >
                                                aprovar · levar à mesa
                                            </button>

                                            {!discarding ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDiscardingId(
                                                            contest.id,
                                                        );
                                                        setReason('');
                                                    }}
                                                    disabled={busy}
                                                    className="t-body min-h-7 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-muted-fg"
                                                >
                                                    descartar
                                                </button>
                                            ) : (
                                                <form
                                                    className="flex flex-1 flex-wrap items-center gap-2"
                                                    onSubmit={(event) => {
                                                        event.preventDefault();
                                                        discard(contest);
                                                    }}
                                                >
                                                    <label
                                                        htmlFor={`reason-${contest.id}`}
                                                        className="sr-only"
                                                    >
                                                        Motivo do descarte
                                                        (opcional)
                                                    </label>
                                                    <input
                                                        id={`reason-${contest.id}`}
                                                        value={reason}
                                                        maxLength={120}
                                                        onChange={(event) =>
                                                            setReason(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        placeholder="motivo (opcional)"
                                                        className="t-body min-h-7 min-w-48 flex-1 border border-line-strong bg-paper px-2"
                                                        autoFocus
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={busy}
                                                        className="t-body min-h-7 border border-line-strong px-3 py-1.5 font-semibold disabled:cursor-not-allowed disabled:text-muted-fg"
                                                    >
                                                        confirmar descarte
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDiscardingId(
                                                                null,
                                                            )
                                                        }
                                                        className="t-body min-h-7 underline underline-offset-2"
                                                    >
                                                        cancelar
                                                    </button>
                                                </form>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </main>

                <ErrorToast />
            </div>
        </>
    );
}
