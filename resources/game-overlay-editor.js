'use strict';

const { send, listen } = window.gameOverlay;
const byId = id => document.getElementById(id);
const source = byId("source");
const url = byId("url");
const options = byId("options");
const key = byId("key");
const frame = byId("frame");
const header = document.querySelector("header");
const footer = document.querySelector("footer");
const grip = byId("grip");
const modifier = navigator.platform.startsWith("Mac") ? "Cmd" : "Ctrl";
const background = byId("clear-background");

function showOptions(show) {
	options.hidden = !show;
	byId("settings").setAttribute("aria-expanded", String(show));
	if (show) options.scrollIntoView({ block: "nearest" });
}

const links = byId("links");
const styles = byId("styles");
const search = byId("search");

// Keep short style variants while dropping long descriptions from the visible label.
function shortLabel(label) {
	const parts = label.split(" - ");
	return parts[1]?.length > 12 ? parts[0] : label;
}

window.gameOverlay.choices(items => {
	links.replaceChildren(new Option("Choose an SSN overlay...", ""));
	links.options[0].disabled = true;
	styles.replaceChildren();
	for (const item of items) {
		if (!item.preview) {
			links.add(new Option(item.label, item.id));
			continue;
		}
		const button = document.createElement("button");
		button.title = item.label;
		button.dataset.match = (item.group + " " + item.label).toLowerCase();
		const img = document.createElement("img");
		img.loading = "lazy";
		img.alt = "";
		img.onerror = () => img.remove();
		img.src = item.preview;
		button.append(img, shortLabel(item.label));
		button.onclick = () => send("source", item.id);
		styles.append(button);
	}
	byId("unavailable").hidden = !!items.length;
	links.hidden = links.length < 2;
	byId("filters").hidden = !styles.childElementCount;
	search.value = "";
	byId("empty").hidden = true;
	styles.scrollTop = 0;
});

listen(state => {
	const opening = frame.hidden && state.editing;
	frame.hidden = !state.editing;
	if (!state.editing) return;
	if (!key.length) {
		for (const value of state.keys) {
			key.add(new Option(value === "Off" ? value : modifier + "+Shift+" + value, value));
		}
	}
	const enteringPicker = state.choosing && byId("picker").hidden;
	frame.classList.toggle("choosing", state.choosing);
	byId("picker").hidden = !state.choosing;
	document.querySelector("#move span").textContent = state.choosing ? "Pin overlay" : "Move";
	for (const id of ["settings", "done", "selection", "shortcut"]) byId(id).hidden = state.choosing;
	if (opening || state.choosing) showOptions(false);
	if (enteringPicker) {
		byId("picker").scrollTop = 0;
		url.value = "";
		url.focus();
	}
	source.title = state.label || (state.loading ? "Loading..." : "Overlay");
	source.textContent = shortLabel(source.title);
	byId("done").disabled = !!state.error || state.loading;
	background.checked = state.clearBackground;
	for (const name of ["zoom", "opacity"]) {
		byId(name).value = state[name];
		byId(name).nextElementSibling.textContent = state[name] + "%";
	}
	key.value = state.key;
	document.querySelector("kbd").textContent = state.shortcut || (state.key === "Off" ? "Off" : "Unavailable");
	byId("notice").hidden = state.choosing || !state.error;
	document.querySelector("#notice span").textContent = state.error;
	byId("invalid").hidden = !state.choosing || !state.error;
	byId("invalid").textContent = state.error;
});

const layout = new ResizeObserver(() => {
	if (!frame.hidden) send("layout", [header.offsetHeight + 2, footer.offsetHeight + 2]);
});
layout.observe(header);
layout.observe(footer);

search.oninput = () => {
	const term = search.value.toLowerCase().trim();
	for (const button of styles.children) button.hidden = !button.dataset.match.includes(term);
	byId("empty").hidden = !!styles.querySelector("button:not([hidden])");
	styles.scrollTop = 0;
};
links.onchange = () => send("source", links.value);
byId("change").onclick = byId("reload").onclick = () => send("choose");
byId("custom").onsubmit = event => {
	event.preventDefault();
	send("custom", url.value.trim());
};
byId("settings").onclick = () => showOptions(options.hidden);
byId("shortcut").onclick = () => { showOptions(true); key.focus(); };
key.onchange = () => send("shortcut", key.value);
background.onchange = () => send("background", background.checked);
byId("reset").onclick = () => send("reset");
byId("cancel").onclick = () => send("cancel");
byId("refresh").onclick = document.querySelector("#notice button").onclick = () => send("retry");
byId("done").onclick = () => send("done");
document.addEventListener("keydown", event => {
	if (event.key === "Escape") {
		if (!options.hidden) showOptions(false);
		else if (event.target !== search || !search.value) send("cancel");
	}
});
for (const name of ["zoom", "opacity"]) {
	const slider = byId(name);
	slider.oninput = () => {
		slider.nextElementSibling.textContent = slider.value + "%";
		send(name, slider.valueAsNumber);
	};
}

// Also works on Windows versions where transparent windows have no native resize border.
let offsetX, offsetY;
grip.onpointerdown = event => {
	grip.setPointerCapture(event.pointerId);
	offsetX = innerWidth - event.screenX;
	offsetY = innerHeight - event.screenY;
};
grip.onpointermove = event => {
	if (!grip.hasPointerCapture(event.pointerId)) return;
	send("resize", [event.screenX + offsetX, event.screenY + offsetY]);
};
grip.onkeydown = event => {
	const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
	if (step) send("resize", [innerWidth + step[0], innerHeight + step[1]]);
};
send("ready");
