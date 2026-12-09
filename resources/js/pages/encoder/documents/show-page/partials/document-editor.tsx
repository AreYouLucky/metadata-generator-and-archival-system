import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
    Alignment,
    Autoformat,
    Autosave,
    BalloonToolbar,
    BlockQuote,
    Bold,
    ClassicEditor,
    Essentials,
    Heading,
    HorizontalLine,
    Image,
    ImageCaption,
    ImageResize,
    ImageStyle,
    ImageToolbar,
    ImageUpload,
    Italic,
    Link,
    List,
    Paragraph,
    PasteFromOffice,
    Strikethrough,
    Table,
    TableToolbar,
    Underline,
    WordCount,
} from 'ckeditor5';
import type { Editor, EditorConfig } from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';
import { useEffect, useRef, useState } from 'react';
import type { DocumentPicture, RewriteChoice } from '@/types/documents';
import { aiAssistPlugin } from './ai-assist-plugin';
import { documentUploadPlugin } from './upload-adapter';

type Props = {
    initialHtml: string;
    onSave: (html: string) => Promise<unknown>;
    upload: (file: File) => Promise<DocumentPicture>;
    onReady: (editor: ClassicEditor) => void;
    onWordCount: (words: number) => void;
    /** A choice from the AI menu, for the highlighted text. */
    onRewrite: (choice: RewriteChoice) => void;
};

/**
 * The document in CKEditor 5 (self-hosted, GPL licence): headings, lists,
 * quotes, tables and pictures that can be resized, captioned and moved by
 * dragging. Pictures dragged in from the side panel land where they are
 * dropped; files dropped or pasted are uploaded. Saves itself 1.5 seconds
 * after the last change.
 */
export default function DocumentEditor({
    initialHtml,
    onSave,
    upload,
    onReady,
    onWordCount,
    onRewrite,
}: Props) {
    // CKEditor reads its config only when it starts, so the callbacks are
    // reached through refs that always hold the latest ones.
    const saveRef = useRef(onSave);
    const uploadRef = useRef(upload);
    const wordCountRef = useRef(onWordCount);
    const rewriteRef = useRef(onRewrite);

    useEffect(() => {
        saveRef.current = onSave;
        uploadRef.current = upload;
        wordCountRef.current = onWordCount;
        rewriteRef.current = onRewrite;
    });

    const [config] = useState<EditorConfig>(() => ({
        licenseKey: 'GPL',
        plugins: [
            Essentials,
            Paragraph,
            Heading,
            Bold,
            Italic,
            Underline,
            Strikethrough,
            Link,
            List,
            BlockQuote,
            Alignment,
            HorizontalLine,
            Table,
            TableToolbar,
            Image,
            ImageCaption,
            ImageStyle,
            ImageToolbar,
            ImageResize,
            ImageUpload,
            PasteFromOffice,
            Autoformat,
            Autosave,
            WordCount,
            BalloonToolbar,
        ],
        extraPlugins: [
            documentUploadPlugin((file) => uploadRef.current(file)),
            aiAssistPlugin((choice) => rewriteRef.current(choice)),
        ],
        // Over highlighted text: the AI menu first, then quick formatting.
        balloonToolbar: ['aiAssist', '|', 'bold', 'italic', 'link'],
        toolbar: {
            items: [
                'aiAssist',
                '|',
                'undo',
                'redo',
                '|',
                'heading',
                '|',
                'bold',
                'italic',
                'underline',
                'strikethrough',
                '|',
                'link',
                'bulletedList',
                'numberedList',
                'blockQuote',
                '|',
                'alignment',
                'insertTable',
                'uploadImage',
                'horizontalLine',
            ],
            shouldNotGroupWhenFull: false,
        },
        heading: {
            options: [
                {
                    model: 'paragraph',
                    title: 'Paragraph',
                    class: 'ck-heading_paragraph',
                },
                {
                    model: 'heading2',
                    view: 'h2',
                    title: 'Heading',
                    class: 'ck-heading_heading2',
                },
                {
                    model: 'heading3',
                    view: 'h3',
                    title: 'Subheading',
                    class: 'ck-heading_heading3',
                },
            ],
        },
        image: {
            toolbar: [
                'toggleImageCaption',
                'imageTextAlternative',
                '|',
                'imageStyle:inline',
                'imageStyle:block',
                'imageStyle:side',
                '|',
                'resizeImage',
            ],
            resizeUnit: '%',
            upload: { types: ['jpeg', 'png'] },
        },
        table: {
            contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
        },
        link: { defaultProtocol: 'https://' },
        autosave: {
            waitingTime: 1500,
            save: (editor: Editor) => saveRef.current(editor.getData()),
        },
        wordCount: {
            onUpdate: ({ words }: { words: number }) =>
                wordCountRef.current(words),
        },
    }));

    return (
        <div className="document-content">
            <CKEditor
                editor={ClassicEditor}
                config={config}
                data={initialHtml}
                onReady={onReady}
            />
        </div>
    );
}
