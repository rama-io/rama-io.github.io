;(() => {
	const loader = document.querySelector('aside.loader')

	const uncover = () => {
		if (loader.classList.contains('done')) return
		loader.classList.add('done')
	}

	window.addEventListener('load', () => {
		document.fonts.load("1em 'Jersey 25'").then(uncover, uncover)
	})

	setTimeout(uncover, 8000)
})()
