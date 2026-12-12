
import { getYouTubeEmbedUrl, getLevelPoints } from "../utils.js";

export async function renderLevel(content, id) {
    try {
        id = decodeURIComponent(id);

        const [levelResponse, listResponse] = await Promise.all([
            fetch(`./_list/${encodeURIComponent(id)}.json`),
            fetch("./_list/_list.json")
        ]);

        if (!levelResponse.ok || !listResponse.ok) {
            throw new Error("Failed to fetch level data");
        }

        const level = await levelResponse.json();
        const levelNames = await listResponse.json();

        const rank = levelNames.indexOf(id) + 1;

        if (rank === 0) {
            throw new Error("Level not found in list");
        }

        const levelPoints = getLevelPoints(rank, levelNames.length);
        const embedUrl = getYouTubeEmbedUrl(level.verification);

        // Set global page background
        const levelId = String(level.id || "").trim();

        if (/^\d+$/.test(levelId)) {
            document.body.style.setProperty(
                "--level-background",
                `url("https://levelthumbs.prevter.me/thumbnail/${levelId}")`
            );
        } else {
            document.body.style.removeProperty("--level-background");
        }

        content.innerHTML = `
            <div class="level-page">

                <div class="level-main">

                    <div class="level-title">
                        <h1>${level.name}</h1>
                        <p>By ${level.creator}</p>
                        <p>Published by ${level.publisher}</p>
                        <p>Verified by ${level.verifier}</p>
                    </div>

                    <div class="level-media">
                        ${embedUrl
                            ? `<div class="video-responsive">
                                <iframe
                                    src="${embedUrl}"
                                    frameborder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowfullscreen>
                                </iframe>
                            </div>`
                            : `<p class="no-video">No video available for this level.</p>`
                        }
                    </div>

                    <div class="level-info">

                        <div class="level-id">
                            <h3>ID</h3>
                            <p>${level.id}</p>
                        </div>

                        <div class="level-points">
                            <h3>Points</h3>
                            <p>${levelPoints}</p>
                        </div>

                        <div class="level-method">
                            <h3>Method</h3>
                            <p>${levelMethod}</p>
                        </div>

                    </div>

                </div>

                <div class="level-records">
                    <h2>Records</h2>
                    <hr>

                    <div class="records-list">
                        ${level.records && level.records.length > 0
                            ? level.records.map(record => `
                                <a href="${record.link}" target="_blank" rel="noopener noreferrer">
                                    ${record.user}
                                </a>
                            `).join("")
                            : `<p>No records yet! Be the first to achieve one!</p>`
                        }
                    </div>
                </div>

            </div>
        `;

    } catch (error) {
        console.error(error);

        content.innerHTML = `
            <div class="level-page">
                <p>Failed to load this level.</p>
            </div>
        `;
    }
}
