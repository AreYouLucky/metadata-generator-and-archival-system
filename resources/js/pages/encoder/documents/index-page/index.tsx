import { Head, router } from '@inertiajs/react';
import { useEffect } from 'react';
import ListSearch from '@/components/all/list-search';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/documents';
import type { DocumentKind, DocumentListItem } from '@/types/documents';
import type { Paginated } from '@/types/pagination';
import DocumentKindFilter from './partials/document-kind-filter';
import DocumentRow from './partials/document-row';

type Props = {
    documents: Paginated<DocumentListItem>;
    filters: { q: string; kind: DocumentKind | '' };
};

/** While something is being written, check every few seconds. */
const POLL_MS = 4000;

/**
 * Articles and minutes the AI wrote from project videos. Open one to edit it
 * and download it as DOCX or PDF. New ones are started from a project page.
 */
export default function DocumentsIndex({ documents, filters }: Props) {
    const isWriting = documents.data.some(
        (document) => document.status === 'generating',
    );

    useEffect(() => {
        if (!isWriting) {
            return;
        }

        const timer = window.setInterval(
            () => router.reload({ only: ['documents'] }),
            POLL_MS,
        );

        return () => window.clearInterval(timer);
    }, [isWriting]);

    return (
        <>
            <Head title="Documents" />
            <PinePage>
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        Documents
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        Articles and minutes written from project videos. To
                        write a new one, tick videos on a project page.{' '}
                        <span className="font-semibold text-white tabular-nums">
                            {formatNumber(documents.total)}
                        </span>{' '}
                        {filters.q || filters.kind ? 'match' : 'in total'}.
                    </p>
                </header>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="min-w-64 flex-1">
                        <ListSearch
                            url={index.url({
                                query: filters.kind
                                    ? { kind: filters.kind }
                                    : {},
                            })}
                            initial={filters.q}
                            label="Search documents"
                        />
                    </div>
                    <DocumentKindFilter
                        kind={filters.kind}
                        search={filters.q}
                    />
                </div>

                {documents.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            Nothing here yet
                        </p>
                        <p className="mt-3 text-sm text-pine-100/75">
                            Open a project, tick processed videos and choose
                            Write… to make an article or minutes.
                        </p>
                    </div>
                ) : (
                    <ul className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        {documents.data.map((document) => (
                            <DocumentRow
                                key={document.id}
                                document={document}
                            />
                        ))}
                    </ul>
                )}
                <SimplePagination page={documents} />
            </PinePage>
        </>
    );
}

DocumentsIndex.layout = {
    breadcrumbs: [{ title: 'Documents', href: index() }],
};
