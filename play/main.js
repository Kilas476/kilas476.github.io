function hideBottomBar() {
	const bottomBar = document.getElementById("bottom-bar");
	if (bottomBar.style.display === "none") {
		bottomBar.style.display = "flex"; // Show the bar
	} else {
		bottomBar.setAttribute("style", "display: none !important;"); // Hide the bar with !important
	}
}

document.addEventListener("DOMContentLoaded", () => {
	const queryString = decodeURIComponent(window.location.search.substring(1));
	const gameTitleElement = document.getElementById("game-title");
	const iframeContainer = document.getElementById("game-placeholder");

	if (!queryString) {
		window.location.href = "/library.html";
		gameTitleElement.textContent = "Error";
	} else {
		const query = queryString.toLowerCase().replace(/%20/g, " ");
		fetch("/index.json")
			.then((response) => response.json())
			.then((data) => {
				const matchingGame = data.find(
					(game) => game.name.toLowerCase() === query,
				);

				if (matchingGame) {
					gameTitleElement.textContent = matchingGame.name;
					document.getElementById("FullscreenGlitchUrl").href =
						matchingGame.url;
					document.getElementById("contentBackground").src =
						matchingGame.imageSrc;

					// Check if OnOtherServer is true
					let gameUrl = matchingGame.url;

					if (matchingGame.OnOtherServer === true) {
						const cloudflareUrl = "https://hypackelcloudflare.pages.dev";
						gameUrl = `${cloudflareUrl}${gameUrl}`;
						document.getElementById("FullscreenGlitchUrl").style.display =
							"none";
						document.getElementById("FullscreenGlitchText").style.display =
							"none";
						document.getElementById("contentBackground").src =
							cloudflareUrl + matchingGame.imageSrc;
					}

					// Check if showbar is explicitly set to false
					if (matchingGame.showbar === false) {
						// Redirect directly to the game's URL if showbar is false
						window.location.href = gameUrl;
					} else {
						// Proceed with iframe loading if showbar is true or undefined
						const originalUrl = gameUrl;
						const replacedUrl = originalUrl.includes("index.html")
							? originalUrl.replace("index.html", "")
							: originalUrl;

						const urlsToTry = [
							`${replacedUrl}game.html`,
							`${replacedUrl}build/index.html`,
							`${replacedUrl}file/index.html`,
							`${replacedUrl}game/index.html`,
						];

						// Load the loading screen immediately
						const showLoadingScreen = () => {
							iframeContainer.innerHTML = `
								<iframe class="game-iframe loading-iframe" id="loading-area" src="/loading.html" width="480" height="800" scrolling="none" frameborder="0" allowfullscreen></iframe>
								<iframe class="game-iframe overlay-iframe" id="overlay-area" src="about:blank" width="480" height="800" scrolling="none" frameborder="0" allowfullscreen></iframe>
							`;

							// Remove loading iframe after 3 seconds
							setTimeout(() => {
								const loadingIframe = document.getElementById("loading-area");
								const overlayIframe = document.getElementById("overlay-area");
								const fullscreenBtn = document.getElementById("fullscreen-btn");
								if (loadingIframe) {
									fullscreenBtn.onclick = () => open_fullscreen();
									fullscreenBtn.classList.remove("fullscreen-btn-disabled");
									overlayIframe.remove();
									loadingIframe.style.display = "none"; // Hide loading iframe
								}

								document
									.getElementById("fullscreen-btn")
									.addEventListener("click", () => {
										const gameContainer =
											document.getElementById("game-player");

										if (!document.fullscreenElement) {
											// Enter fullscreen
											if (gameContainer.requestFullscreen) {
												gameContainer.requestFullscreen();
											} else if (gameContainer.webkitRequestFullscreen) {
												gameContainer.webkitRequestFullscreen();
											} else if (gameContainer.msRequestFullscreen) {
												gameContainer.msRequestFullscreen();
											} else if (gameContainer.mozRequestFullScreen) {
												gameContainer.mozRequestFullScreen();
											}
										} else {
											// Exit fullscreen
											if (document.exitFullscreen) {
												document.exitFullscreen();
											} else if (document.webkitExitFullscreen) {
												document.webkitExitFullscreen();
											} else if (document.msExitFullscreen) {
												document.msExitFullscreen();
											} else if (document.mozCancelFullScreen) {
												document.mozCancelFullScreen();
											}
										}
									});

								function open_fullscreen() {
									const gameContainer = document.getElementById("game-player");

									if (!document.fullscreenElement) {
										// Enter fullscreen
										if (gameContainer.requestFullscreen) {
											gameContainer.requestFullscreen();
										} else if (gameContainer.webkitRequestFullscreen) {
											gameContainer.webkitRequestFullscreen();
										} else if (gameContainer.msRequestFullscreen) {
											gameContainer.msRequestFullscreen();
										} else if (gameContainer.mozRequestFullScreen) {
											gameContainer.mozRequestFullScreen();
										}
									} else {
										// Exit fullscreen
										if (document.exitFullscreen) {
											document.exitFullscreen();
										} else if (document.webkitExitFullscreen) {
											document.webkitExitFullscreen();
										} else if (document.msExitFullscreen) {
											document.msExitFullscreen();
										} else if (document.mozCancelFullScreen) {
											document.mozCancelFullScreen();
										}
									}
								}
							}, 3000);
						};

						const loadGame = async (url) => {
							// Load the game iframe and bottom bar
							iframeContainer.innerHTML += `
								<iframe class="game-iframe" id="game-area" src="${url}" width="480" height="800" scrolling="none" frameborder="0" allowfullscreen></iframe>
							`;
						};

						const tryUrls = async () => {
							// Display loading.html immediately
							showLoadingScreen();

							// Check each URL one by one
							for (const currentUrl of urlsToTry) {
								try {
									const response = await fetch(currentUrl, { method: "HEAD" });
									if (response.ok) {
										await loadGame(currentUrl);
										return;
									}
								} catch (error) {
									console.error("Error checking URL:", error);
								}
							}

							// Fallback to the original URL if all URLs fail
							await loadGame(originalUrl);
						};

						// Initialize URL check on button click
						const playButton = document.getElementById("play-now-btn");
						playButton.addEventListener("click", () => {
							tryUrls();
						});
					}
				} else {
					gameTitleElement.textContent = "Game not found";
				}
			})
			.catch((error) => {
				console.error("Error fetching JSON:", error);
				gameTitleElement.textContent = "Error fetching game data";
			});
	}




	// Random Games:
	fetch('/index.json')
  .then(response => response.json())
  .then(data => {
    const randomGamesContainer = document.querySelector('#random-games');

    // Pick 4 random games
    const shuffled = data.sort(() => 0.5 - Math.random());
    const selectedGames = shuffled.slice(0, 4);

    // Generate HTML for each game
    for (const game of selectedGames) {
      const imageSrc = game.OnOtherServer 
        ? `https://hypackelcloudflare.pages.dev/${game.imageSrc}` 
        : game.imageSrc;

      const gameCard = document.createElement('div');
      gameCard.classList.add('randcard');
      gameCard.innerHTML = `
        <img src="${imageSrc}" class="card-img-top img-fluid" alt="${game.name}" style="height: 120px; object-fit: cover;">
        <div class="card-body">
          <h6 class="card-title">${game.name}</h6>
        </div>
      `;
      gameCard.addEventListener('click', () => {
        window.location.href = `/play/index.html?${game.name}`;
      });
      randomGamesContainer.appendChild(gameCard);
    }
  })
  .catch(error => console.error('Error loading games:', error));

  
});
