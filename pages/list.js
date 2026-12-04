
import { getThumbnailFromId } from "../utils.js";

export async function renderList(content) {
    content.innerHTML = `
        <div class="list-page">
            <div id="list"></div>
        </div>
    `;

    const list = content.querySelector("#list");

    try {
        const listResponse = await fetch("./_list/_list.json");

        if (!listResponse.ok) {
            throw new Error("Failed to load _list.json");
        }

        const levelNames = await listResponse.json();

        const responses = await Promise.all(
            levelNames.map(id => fetch(`./_list/${id}.json`))
        );

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to load one or more levels");
        }

        const data = await Promise.all(
            responses.map(response => response.json())
        );

        data.forEach((item, index) => {
            const fileName = levelNames[index];
            const card = document.createElement("div");

            card.className = "card";

            card.onclick = () => {
                location.hash = `#/level/${encodeURIComponent(fileName)}`;
            };

            card.innerHTML = `
                <a href="${item.verification}" target="_blank" rel="noopener noreferrer">
                    <img src="${getThumbnailFromId(item.verification)}">
                </a>

                <div class="card-text">
                    <h1>#${index + 1} - ${item.name}</h1>
                    <h2>${item.publisher}</h2>
                </div>
            `;

            const link = card.querySelector("a");

            link.addEventListener("click", event => {
                event.stopPropagation();
            });

            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        list.innerHTML = `<p>Failed to load the list.</p>`;
    }
}