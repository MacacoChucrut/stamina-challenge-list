
import { renderList } from "./pages/list.js";
import { renderLevel } from "./pages/level.js";
import { renderLeaderboard } from "./pages/leaderboard.js";

const content = document.getElementById("content");

function router() {
    const path = location.hash.replace(/^#\/?/, "");
    const segments = path.split("/").filter(Boolean);

    const view = segments[0] || "list";
    const param = segments[1];

    switch (view) {
        case "list":
            renderList(content);
            break;

        case "leaderboard":
            renderLeaderboard(content);
            break;

        case "level":
            if (param) {
                renderLevel(content, param);
            } else {
                renderList(content);
            }
            break;

        default:
            renderList(content);
            break;
    }
    if (view !== "level") {
    document.body.style.removeProperty("--level-background");
}
}

window.addEventListener("hashchange", router);
window.addEventListener("load", router);