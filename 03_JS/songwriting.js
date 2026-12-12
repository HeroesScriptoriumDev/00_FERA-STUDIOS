/*
*
*   File: songwriting.js
*   Author: Matthew Ferreira
*   Verified: 3 December, 2026
*
*/

document.querySelectorAll(".album-shuffle").forEach((card) => {
    const grid = card.closest(".song-grid");
    const button = card.querySelector(".shuffle-button");
    const player = card.querySelector(".shuffle-player");
    const status = card.querySelector(".shuffle-status");

    const tracks = Array.from(
        grid.querySelectorAll(":scope > .project-card:not([data-unreleased])")
    ).flatMap((trackCard) => {
        const source = trackCard.querySelector("audio source");
        const title = trackCard.querySelector("h3");
        return source && title
            ? [{ src: source.src, title: title.textContent.trim() }]
            : [];
    });

    let queue = [];

    async function playNextTrack() {
        const track = queue.shift();

        if (!track) {
            status.textContent = "Shuffle complete.";
            return;
        }

        player.hidden = false;
        player.src = track.src;
        status.textContent = `Now playing: ${track.title}`;

        try {
            await player.play();
        } catch (error) {
            if (error.name === "NotAllowedError") {
                status.textContent = `Press play to hear ${track.title}.`;
            } else if (error.name !== "AbortError") {
                status.textContent = `Could not play ${track.title}.`;
            }
        }
    }

    button.disabled = tracks.length === 0;

    button.addEventListener("click", () => {
        queue = [...tracks];

        for (let index = queue.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [queue[index], queue[randomIndex]] = [queue[randomIndex], queue[index]];
        }

        playNextTrack();
    });

    player.addEventListener("ended", playNextTrack);
});

const songPlayers = document.querySelectorAll(".song-grid audio");

songPlayers.forEach((player) => {
    player.addEventListener("play", () => {
        songPlayers.forEach((otherPlayer) => {
            if (otherPlayer !== player) otherPlayer.pause();
        });
    });
});