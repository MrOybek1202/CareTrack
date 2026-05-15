const Avatar = ({ src, name, size = 48, className = '' }) => {
	const style = { width: size, height: size }

	const isImage =
		src &&
		(src.startsWith('data:') ||
			src.startsWith('http') ||
			src.includes('/uploads/') ||
			src.match(/^data:image\//))

	if (isImage) {
		return (
			<img
				src={src}
				alt={name}
				style={style}
				className={`rounded-full object-cover ${className}`}
			/>
		)
	}

	const initials = name
		? name
				.split(' ')
				.map(p => p[0])
				.join('')
				.slice(0, 2)
				.toUpperCase()
		: (src || '').slice(0, 2).toUpperCase()

	return (
		<div
			style={style}
			className={`flex items-center justify-center rounded-full bg-primary-fixed text-primary font-bold ${className}`}
		>
			{initials}
		</div>
	)
}

export default Avatar
