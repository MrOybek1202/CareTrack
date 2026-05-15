import { UploadCloud } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import Avatar from './Avatar'

const UploadAvatar = ({
	value,
	onChange,
	label = 'Upload Avatar',
	accept = 'image/png,image/jpeg,image/webp',
	maxSize = 2 * 1024 * 1024,
}) => {
	const [dragOver, setDragOver] = useState(false)
	const inputRef = useRef()

	const handleFile = useCallback(
		async file => {
			if (!file) return
			const validTypes = ['image/png', 'image/jpeg', 'image/webp']
			if (!validTypes.includes(file.type)) {
				alert('Invalid file type')
				return
			}
			if (file.size > maxSize) {
				alert('File too large (max 2MB)')
				return
			}
			const dataUrl = await new Promise(res => {
				const reader = new FileReader()
				reader.onload = () => res(reader.result)
				reader.readAsDataURL(file)
			})
			onChange && onChange(dataUrl)
		},
		[maxSize, onChange],
	)

	const onDrop = useCallback(
		e => {
			e.preventDefault()
			setDragOver(false)
			const file = e.dataTransfer?.files?.[0]
			handleFile(file)
		},
		[handleFile],
	)

	return (
		<div>
			<label className='mb-2 block text-sm font-medium text-on-surface-variant'>
				{label}
			</label>
			<div
				onDragOver={e => {
					e.preventDefault()
					setDragOver(true)
				}}
				onDragLeave={() => setDragOver(false)}
				onDrop={onDrop}
				className={`group relative flex items-center gap-4 rounded-lg border-2 p-4 ${dragOver ? 'border-primary/70 bg-primary/5' : 'border-dashed border-surface-container/60'}`}
				style={{ minHeight: 96 }}
				onClick={() => inputRef.current?.click()}
			>
				<div className='flex w-24 items-center justify-center'>
					{value ? (
						<Avatar src={value} name='preview' size={72} />
					) : (
						<div className='flex h-20 w-20 items-center justify-center rounded-md border border-surface-container p-2'>
							<UploadCloud className='h-8 w-8 text-outline' />
						</div>
					)}
				</div>

				<div className='flex-1'>
					<p className='text-sm font-semibold text-text-dark'>
						{value ? 'Image selected' : 'Click or drag image to upload'}
					</p>
					<p className='mt-1 text-xs text-on-surface-variant'>
						PNG, JPEG, WEBP — max 2MB
					</p>
				</div>

				<input
					ref={inputRef}
					type='file'
					accept={accept}
					className='hidden'
					onChange={e => handleFile(e.target.files?.[0])}
				/>
			</div>
		</div>
	)
}

export default UploadAvatar
