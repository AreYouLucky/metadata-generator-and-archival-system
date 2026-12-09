export type DocumentKind = 'article' | 'minutes';

export type DocumentStatus = 'generating' | 'ready' | 'failed';

export type DocumentExportFormat = 'docx' | 'pdf';

/** A row of the documents list. */
export type DocumentListItem = {
    id: string;
    kind: DocumentKind;
    status: DocumentStatus;
    title: string;
    excerpt: string;
    error: string | null;
    project: { id: string; title: string } | null;
    /** The author's name, for admins (who see everyone's documents). */
    author: string | null;
    records_count: number;
    created_at: string | null;
    updated_at: string | null;
};

export type DocumentDetail = {
    id: string;
    kind: DocumentKind;
    status: DocumentStatus;
    title: string;
    /** Sanitised HTML, as the editor saves it. */
    body: string;
    error: string | null;
    project: { id: string; title: string } | null;
    updated_at: string | null;
};

/** A picture that can be dragged into the document. */
export type DocumentPicture = {
    id: number;
    url: string;
};

export type DocumentFrame = DocumentPicture & {
    time_sec: number;
    description: string | null;
};

/** A video the document was written from, with its key frames. */
export type DocumentSource = {
    id: string;
    title: string;
    frames: DocumentFrame[];
};

/** What was ticked on the project page. */
export type VideoSelection = {
    wholeProject: boolean;
    seriesIds: string[];
    recordIds: string[];
};

/** The project page's ticks, handed down to the series and video rows. */
export type VideoPicker = {
    selection: VideoSelection;
    setRecord: (recordId: string, checked: boolean) => void;
    setSeries: (seriesId: string, checked: boolean) => void;
};

export type RewriteAction = 'improve' | 'rewrite' | 'shorten' | 'tone';

export type RewriteTone = 'formal' | 'neutral' | 'friendly' | 'persuasive';

/** One entry of the editor's AI menu. */
export type RewriteChoice = {
    action: RewriteAction;
    tone: RewriteTone | null;
    label: string;
};
