import { useMemo } from 'react'
import { CKEditor } from 'ckeditor4-react'
import type { CKEditorEventHandler, CKEditorNamespaceHandler } from 'ckeditor4-react'

interface RichTextEditorProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: string
  height?: number
}

/** CKEditor v4 wrapper mirroring the vv-studio `RichTextEditor` configuration. */
export function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Write content here...',
  minHeight = '220px',
  height = 250,
}: RichTextEditorProps) {
  const config = useMemo(
    () => ({
      versionCheck: false,
      extraPlugins: 'colorbutton,font,justify',
      placeholder,
      height: height || 250,
      toolbar: [
        { name: 'document', items: ['Source', '-', 'Preview'] },
        {
          name: 'clipboard',
          items: [
            'Cut',
            'Copy',
            'Paste',
            'PasteText',
            'PasteFromWord',
            '-',
            'Undo',
            'Redo',
          ],
        },
        { name: 'editing', items: ['Find', 'Replace', '-', 'SelectAll'] },
        '/',
        {
          name: 'basicstyles',
          items: [
            'Bold',
            'Italic',
            'Underline',
            'Strike',
            'Subscript',
            'Superscript',
            '-',
            'CopyFormatting',
            'RemoveFormat',
          ],
        },
        {
          name: 'paragraph',
          items: [
            'NumberedList',
            'BulletedList',
            '-',
            'Outdent',
            'Indent',
            '-',
            'Blockquote',
            '-',
            'JustifyLeft',
            'JustifyCenter',
            'JustifyRight',
            'JustifyBlock',
          ],
        },
        { name: 'links', items: ['Link', 'Unlink', 'Anchor'] },
        { name: 'insert', items: ['Image', 'Table', 'HorizontalRule', 'SpecialChar'] },
        '/',
        { name: 'styles', items: ['Styles', 'Format', 'Font', 'FontSize'] },
        { name: 'colors', items: ['TextColor', 'BGColor'] },
        { name: 'tools', items: ['Maximize', 'ShowBlocks'] },
      ],
      removeButtons: '',
    }),
    [height, placeholder],
  )

  return (
    <div
      className="ckeditor4-wrapper overflow-hidden rounded-2xl border border-black/[0.06] bg-white text-stone-900 shadow-soft"
      style={{ ['--ck-min-height' as string]: minHeight }}
    >
      <CKEditor
        initData={value || ''}
        config={config}
        onBeforeLoad={((CKEDITOR) => {
          if (CKEDITOR && CKEDITOR.config) {
            ;(CKEDITOR.config as Record<string, unknown>).versionCheck = false
          }
        }) as CKEditorNamespaceHandler}
        onChange={((event: { editor?: { getData?: () => string } }) => {
          const data = event.editor?.getData?.()
          if (typeof data === 'string') onChange(data)
        }) as CKEditorEventHandler<'change'>}
      />
    </div>
  )
}
