
import { getLevelPoints } from "../utils.js";

export async function renderLeaderboard(content) {
    try {
        const listResponse = await fetch("./_list/_list.json");

        if (!listResponse.ok) {
            throw new Error("Failed to load _list.json");
        }

        const levelNames = await listResponse.json();

        const responses = await Promise.all(
            levelNames.map(name => fetch(`./_list/${name}.json`))
        );

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to load one or more levels");
        }

        const levelsData = await Promise.all(
            responses.map(response => response.json())
        );

        const players = {};

        const initPlayer = (name) => {
            if (!players[name]) {
                players[name] = {
                    name: name,
                    points: 0,
                    completed: [],
                    verifications: []
                };
            }
        };

        const totalLevels = levelsData.length;

        levelsData.forEach((level, index) => {
            const rank = index + 1;

            const levelPoints = parseFloat(
                getLevelPoints(rank, totalLevels)
            );

            const records = level.records || [];
            const verifier = typeof level.verifier === "string"
                ? level.verifier.trim()
                : "";

            // Completions
            records.forEach(record => {
                const userName = record.user.trim();

                if (!userName) return;

                initPlayer(userName);

                players[userName].completed.push({
                    name: level.name,
                    rank: rank
                });
            });

            // Verifications
            if (verifier) {
                initPlayer(verifier);

                players[verifier].verifications.push({
                    name: level.name,
                    rank: rank
                });
            }

            const participants = new Set([
                ...records.map(record => record.user.trim()),
                verifier
            ]);

            participants.forEach(userName => {
                if (!userName) return;

                initPlayer(userName);
                players[userName].points += levelPoints;
            });
        });

        const leaderboard = Object.values(players).sort(
            (a, b) => b.points - a.points
        );

        content.innerHTML = `
            <div class="leaderboard-page">

                <div class="stats-players">

                    <div class="search-bar">
                        <input
                            type="text"
                            id="player-search"
                            placeholder="Search Players..."
                        >
                    </div>

                    <ul id="players-list">
                        ${renderPlayerListItems(leaderboard)}
                    </ul>

                </div>

                <div class="stats-content" id="player-details"></div>

            </div>
        `;

        function renderPlayerListItems(list) {
            return list.map(player => {
                const globalRank = leaderboard.findIndex(
                    p => p.name === player.name
                ) + 1;

                return `
                    <li class="player-item" data-name="${player.name}">
                        <span><strong>#${globalRank}</strong></span>
                        <span>${player.name}</span>
                        <span>${player.points.toFixed(2)}</span>
                    </li>
                `;
            }).join("");
        }

        function selectPlayer(player) {
            const globalRank = leaderboard.findIndex(
                p => p.name === player.name
            ) + 1;

            const sortedCompleted = [...player.completed].sort(
                (a, b) => a.rank - b.rank
            );

            const sortedVerifications = [...player.verifications].sort(
                (a, b) => a.rank - b.rank
            );

            const hardestDemon = sortedCompleted.length > 0
                ? sortedCompleted[0].name
                : "None";

            const detailsContainer = content.querySelector("#player-details");

            detailsContainer.innerHTML = `
                <h1>#${globalRank} - ${player.name}</h1>

                <div class="stats-top">

                    <div class="stats-points">
                        <h3>Points</h3>
                        <p>${player.points.toFixed(2)}</p>
                    </div>

                    <div class="stats-hardest">
                        <h3>Hardest</h3>
                        <p>${hardestDemon}</p>
                    </div>

                </div>

                <div class="stats-verified">
                    <h3>Verified</h3>

                    <p>
                        ${sortedVerifications.length > 0
                            ? sortedVerifications.map(d => d.name).join(" - ")
                            : "None"
                        }
                    </p>
                </div>

                <div class="stats-completed">
                    <h3>Completed</h3>

                    <p>
                        ${sortedCompleted.length > 0
                            ? sortedCompleted.map(d => d.name).join(" - ")
                            : "None"
                        }
                    </p>
                </div>
            `;

            content.querySelectorAll(".player-item").forEach(el => {
                el.classList.toggle(
                    "active",
                    el.dataset.name === player.name
                );
            });
        }

        const playersListEl = content.querySelector("#players-list");

        playersListEl.addEventListener("click", event => {
            const item = event.target.closest(".player-item");

            if (item) {
                const player = leaderboard.find(
                    p => p.name === item.dataset.name
                );

                if (player) selectPlayer(player);
            }
        });

        const searchInput = content.querySelector("#player-search");

        searchInput.addEventListener("input", event => {
            const query = event.target.value.toLowerCase();

            const filtered = leaderboard.filter(player =>
                player.name.toLowerCase().includes(query)
            );

            playersListEl.innerHTML = renderPlayerListItems(filtered);
        });

        if (leaderboard.length > 0) {
            selectPlayer(leaderboard[0]);
        } else {
            content.querySelector("#player-details").innerHTML = `
                <p>No players yet!</p>
            `;
        }

    } catch (error) {
        console.error(error);

        content.innerHTML = `
            <div class="leaderboard-page">
                <p>Failed to load leaderboard.</p>
            </div>
        `;
    }
}