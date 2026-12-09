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

	const setBird = y => sideNav.style.setProperty('--y', `${y}px`)

	const update = () => {
		setBird(yFromScroll(window.scrollY, stops()))
	}

	let queued = false
	let idleTimer
	let lastY = window.scrollY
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
			sideNav.classList.remove('up', 'down')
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
})()
