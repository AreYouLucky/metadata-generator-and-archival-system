import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import SpeakerOption from '@/components/encoder/speaker-option';
import VisualAnalysisOptions from '@/components/encoder/visual-analysis-options';
import type { VisualAnalysisValues } from '@/components/encoder/visual-analysis-options';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { PresetName, PresetRules } from '@/types/records';

export type UploadOptionValues = {
    preset: PresetName;
    customPrompt: string;
    expectedMd5: string;
    expectedSha256: string;
    diarization: boolean;
} & VisualAnalysisValues;

type Props = {
    /** The project picker, shown first. */
    children?: ReactNode;
    presets: PresetRules[];
    values: UploadOptionValues;
    onChange: (values: UploadOptionValues) => void;
    /** The chosen clip's working title (null when no clip is chosen). */
    title: string | null;
    onTitleChange: (title: string) => void;
    /** Several clips: they share these settings and get a batch name. */
    batchName: string | null;
    onBatchNameChange: (name: string) => void;
    /** A manifest's checksums apply to a single uploaded file only. */
    checksumsAvailable: boolean;
    disabled: boolean;
};

const SECTION = 'grid gap-5 py-7 first:pt-0 last:pb-0';
const SECTION_TITLE =
    'font-display text-lg leading-none font-extrabold text-pine-700 uppercase';

/**
 * The import settings on a white card: the project, the clip's title (or the
 * batch name), what the metadata is for, and the analysis to run, in short
 * sections split by rules. Checksums from a manifest fold away.
 */
export default function UploadOptions({
    children,
    presets,
    values,
    onChange,
    title,
    onTitleChange,
    batchName,
    onBatchNameChange,
    checksumsAvailable,
    disabled,
}: Props) {
    const set = (changes: Partial<UploadOptionValues>) =>
        onChange({ ...values, ...changes });

    return (
        <div className="grid gap-7 p-6 sm:p-8">
            <h2 className="font-display text-3xl leading-none font-black uppercase">
                Settings
            </h2>

            <div className="grid divide-y divide-pine-950/10">
                <section className={SECTION}>{children}</section>

                {(batchName !== null || title !== null) && (
                    <section className={SECTION}>
                        {batchName !== null && (
                            <div className="grid gap-2">
                                <Label htmlFor="batch-name">Batch name</Label>
                                <Input
                                    id="batch-name"
                                    value={batchName}
                                    maxLength={120}
                                    disabled={disabled}
                                    placeholder="Defaults to the upload date"
                                    onChange={(event) =>
                                        onBatchNameChange(event.target.value)
                                    }
                                />
                            </div>
                        )}
                        {title !== null && (
                            <div className="grid gap-2">
                                <Label htmlFor="title">
                                    {batchName !== null
                                        ? 'Title of the chosen clip'
                                        : 'Working title'}
                                </Label>
                                <Input
                                    id="title"
                                    value={title}
                                    maxLength={250}
                                    disabled={disabled}
                                    placeholder="Defaults to the file name"
                                    onChange={(event) =>
                                        onTitleChange(event.target.value)
                                    }
                                />
                            </div>
                        )}
                    </section>
                )}

                <section className={SECTION}>
                    <h3 className={SECTION_TITLE}>Metadata</h3>
                    <div className="grid gap-2">
                        <Label htmlFor="preset">Written for</Label>
                        <Select
                            value={values.preset}
                            disabled={disabled}
                            onValueChange={(preset) =>
                                set({ preset: preset as PresetName })
                            }
                        >
                            <SelectTrigger id="preset" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {presets.map((preset) => (
                                    <SelectItem
                                        key={preset.name}
                                        value={preset.name}
                                    >
                                        {preset.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="custom-prompt">
                            Instructions for the AI{' '}
                            <span className="font-normal text-pine-500">
                                (optional)
                            </span>
                        </Label>
                        <Textarea
                            id="custom-prompt"
                            value={values.customPrompt}
                            maxLength={2000}
                            disabled={disabled}
                            rows={3}
                            placeholder="e.g. Write in Filipino."
                            onChange={(event) =>
                                set({ customPrompt: event.target.value })
                            }
                        />
                    </div>
                </section>

                <section className={SECTION}>
                    <h3 className={SECTION_TITLE}>Analysis</h3>
                    <SpeakerOption
                        idPrefix="upload"
                        checked={values.diarization}
                        onChange={(diarization) => set({ diarization })}
                        disabled={disabled}
                        hint={false}
                    />
                    <VisualAnalysisOptions
                        idPrefix="upload"
                        values={values}
                        onChange={(visual) => set(visual)}
                        disabled={disabled}
                        hint={false}
                    />
                </section>

                {checksumsAvailable && (
                    <section className={SECTION}>
                        <Collapsible>
                            <CollapsibleTrigger className="group flex items-center gap-1 text-sm font-medium text-pine-600 hover:text-pine-950 focus-visible:underline focus-visible:outline-none">
                                <ChevronDown
                                    className="size-4 transition-transform group-data-[state=open]:rotate-180"
                                    aria-hidden
                                />
                                Checksums from a manifest
                            </CollapsibleTrigger>
                            <CollapsibleContent className="mt-4 grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="expected-sha256">
                                        SHA-256
                                    </Label>
                                    <Input
                                        id="expected-sha256"
                                        value={values.expectedSha256}
                                        disabled={disabled}
                                        spellCheck={false}
                                        className="font-mono text-xs"
                                        onChange={(event) =>
                                            set({
                                                expectedSha256:
                                                    event.target.value.trim(),
                                            })
                                        }
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="expected-md5">MD5</Label>
                                    <Input
                                        id="expected-md5"
                                        value={values.expectedMd5}
                                        disabled={disabled}
                                        spellCheck={false}
                                        className="font-mono text-xs"
                                        onChange={(event) =>
                                            set({
                                                expectedMd5:
                                                    event.target.value.trim(),
                                            })
                                        }
                                    />
                                </div>
                            </CollapsibleContent>
                        </Collapsible>
                    </section>
                )}
            </div>
        </div>
    );
}
