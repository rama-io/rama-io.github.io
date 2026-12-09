;(() => {
	const sideNav = document.querySelector('aside.side-nav')

	const bird = sideNav.querySelector('.bird')
	const track = sideNav.querySelector('.track')
	const dots = [...document.querySelectorAll('nav a')]

	const stops = () => {
		const max = Math.max(
			0,
			document.documentElement.scrollHeight - window.innerHeight
		)
		const trackTop = track.getBoundingClientRect().top
		return dots.map(dot => {
			const id = dot.hash.slice(1)
			const target = id === 'top' ? null : document.getElementById(id)
			const rect = dot.getBoundingClientRect()
			return {
				scroll: target
					? Math.min(
							max,
							Math.max(0, target.getBoundingClientRect().top + window.scrollY)
						)
					: 0,
				y: rect.top + rect.height / 2 - trackTop,
			}
		})
	}

	const yFromScroll = (scroll, points) => {
		if (!points.length) return 0
		if (scroll <= points[0].scroll) return points[0].y
		for (let i = points.length - 1; i >= 0; i--) {
			if (scroll >= points[i].scroll) {
				const a = points[i]
				const b = points[i + 1]
				if (!b || b.scroll <= a.scroll) return a.y
				return a.y + ((scroll - a.scroll) / (b.scroll - a.scroll)) * (b.y - a.y)
			}
		}
		return points[0].y
	}

	const scrollFromY = (y, points) => {
		if (!points.length) return 0
		if (y <= points[0].y) return points[0].scroll
		for (let i = 0; i < points.length - 1; i++) {
			const a = points[i]
			const b = points[i + 1]
			if (y <= b.y) {
				return a.scroll + ((y - a.y) / (b.y - a.y)) * (b.scroll - a.scroll)
			}
		}
		return points[points.length - 1].scroll
	}

	const setBird = y => sideNav.style.setProperty('--y', `${y}px`)

	const update = () => {
		setBird(yFromScroll(window.scrollY, stops()))
	}

	let queued = false
	let idleTimer
	let lastY = window.scrollY
	let drag = null
	const onScroll = () => {
		const y = window.scrollY
		if (y !== lastY) {
			sideNav.classList.toggle('down', y > lastY)
			sideNav.classList.toggle('up', y < lastY)
			lastY = y
		}
		sideNav.classList.add('scrolling')
		clearTimeout(idleTimer)
		idleTimer = setTimeout(() => {
			sideNav.classList.remove('scrolling')
			if (!drag) sideNav.classList.remove('up', 'down')
		}, 180)
		if (queued) return
		queued = true
		requestAnimationFrame(() => {
			queued = false
			update()
		})
	}

	window.addEventListener('scroll', onScroll, { passive: true })
	window.addEventListener('resize', update)
	window.addEventListener('load', update)
	update()

	bird.addEventListener('pointerdown', event => {
		const points = stops()
		const trackRect = track.getBoundingClientRect()
		if (!points.length || trackRect.height <= 0) return
		event.preventDefault()
		const birdY = yFromScroll(window.scrollY, points)
		drag = {
			id: event.pointerId,
			lastY: event.clientY,
			offset: birdY - (event.clientY - trackRect.top),
		}
		bird.setPointerCapture(event.pointerId)
		sideNav.classList.add('dragging')
	})

	bird.addEventListener('pointermove', event => {
		if (!drag || event.pointerId !== drag.id) return
		if (event.clientY !== drag.lastY) {
			sideNav.classList.toggle('down', event.clientY > drag.lastY)
			sideNav.classList.toggle('up', event.clientY < drag.lastY)
			drag.lastY = event.clientY
		}
		const points = stops()
		const y = event.clientY - track.getBoundingClientRect().top + drag.offset
		const top = scrollFromY(y, points)
		window.scrollTo({ top, behavior: 'instant' })
		setBird(yFromScroll(top, points))
	})

	const endDrag = event => {
		if (!drag || event.pointerId !== drag.id) return
		if (bird.hasPointerCapture(drag.id)) bird.releasePointerCapture(drag.id)
		drag = null
		sideNav.classList.remove('dragging', 'up', 'down')
	}

	bird.addEventListener('pointerup', endDrag)
	bird.addEventListener('pointercancel', endDrag)
})()
