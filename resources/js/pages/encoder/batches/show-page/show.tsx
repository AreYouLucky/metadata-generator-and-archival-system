import { Head } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import { AlertTriangle, CheckCircle2, Film, Loader } from 'lucide-react';
import FilmStripStats from '@/components/all/film-strip-stats';
import type { FilmStripTile } from '@/components/all/film-strip-stats';
import PinePage from '@/components/all/pine-page';
import { useBatchChannel } from '@/hooks/use-batch';
import { formatDateTime, formatNumber } from '@/lib/utilities';
import { show } from '@/routes/batches';
import { index as recordsIndex } from '@/routes/records';
import type { Batch, BatchRecord } from '@/types/batches';
import type { RecordProgressEvent } from '@/types/records';
import BatchRecordRow from './partials/batch-record-row';
import BatchZipPanel from './partials/batch-zip-panel';

type Props = {
    batch: Batch;
    records: BatchRecord[];
};

/**
 * A batch (PROJECT_SPEC §9, pages/encoder/batches/show.tsx) on a pine page:
 * the counts on the green film strip, every record's progress (live over
 * Reverb) on a white list, and the ZIP of their exports beside it.
 */
export default function BatchShow({ batch, records: initialRecords }: Props) {
    const [records, setRecords] = useState(initialRecords);
    const [synced, setSynced] = useState(initialRecords);

    // A partial reload (counts or ZIP changed) brings fresh rows.
    if (synced !== initialRecords) {
        setSynced(initialRecords);
        setRecords(initialRecords);
    }

    const onRecordProgress = useCallback((event: RecordProgressEvent) => {
        setRecords((current) =>
            current.map((record) =>
                record.id !== event.record_id
                    ? record
                    : {
                          ...record,
                          processing_status: event.processing_status,
                          stages: record.stages.map((stage) =>
                              stage.stage === event.stage.stage
                                  ? { ...stage, ...event.stage }
                                  : stage,
                          ),
                      },
            ),
        );
    }, []);

    useBatchChannel(batch.id, { onRecordProgress });

    const included = records.filter(
        (record) =>
            record.zip_exclusions.length === 0 &&
            record.processing_status !== 'queued' &&
            record.processing_status !== 'processing',
    ).length;
    const finished = batch.completed + batch.failed;
    const tiles: FilmStripTile[] = [
        {
            label: 'Videos in the batch',
            value: formatNumber(batch.total),
            hint: 'Each one becomes its own record',
            icon: Film,
        },
        {
            label: 'Processed',
            value: formatNumber(batch.completed),
            hint:
                batch.total > 0
                    ? Math.round((batch.completed / batch.total) * 100) +
                      '% of the batch'
                    : 'Nothing yet',
            icon: CheckCircle2,
        },
        {
            label: 'Still working',
            value: formatNumber(Math.max(0, batch.total - finished)),
            hint: 'Queued or processing',
            icon: Loader,
        },
        {
            label: 'Failed',
            value: formatNumber(batch.failed),
            hint:
                batch.failed > 0
                    ? 'Open one to retry it'
                    : 'Nothing has failed',
            icon: AlertTriangle,
        },
    ];

    return (
        <>
            <Head title={batch.name} />
            <PinePage>
                <header className="grid max-w-5xl gap-4">
                    <h1 className="font-display text-5xl leading-[0.9] font-black text-balance uppercase sm:text-6xl">
                        {batch.name}
                    </h1>
                    <p className="text-base text-pine-100/80">
                        Batch uploaded {formatDateTime(batch.created_at)}.{' '}
                        {batch.status === 'done'
                            ? 'Every video has been processed.'
                            : 'Progress updates live as each video moves through processing.'}
                    </p>
                </header>

                <FilmStripStats tiles={tiles} label="Batch progress" />

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
                    {records.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                            <p className="font-display text-3xl leading-none font-extrabold uppercase">
                                Nothing left
                            </p>
                            <p className="mt-3 text-sm text-pine-200/80">
                                Every record of this batch has been deleted.
                            </p>
                        </div>
                    ) : (
                        <ul
                            className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]"
                            aria-label="Records in this batch"
                        >
                            {records.map((record) => (
                                <BatchRecordRow
                                    key={record.id}
                                    record={record}
                                />
                            ))}
                        </ul>
                    )}
                    <div className="lg:sticky lg:top-20">
                        <BatchZipPanel batch={batch} includedCount={included} />
                    </div>
                </div>
            </PinePage>
        </>
    );
}

BatchShow.layout = ({ batch }: Props) => ({
    breadcrumbs: [
        { title: 'Records', href: recordsIndex() },
        { title: batch.name, href: show(batch.id) },
    ],
});
