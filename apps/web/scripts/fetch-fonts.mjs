// Chillax is free to self-host, but its licence doesn't allow sharing the files through a public
// repository. So they are downloaded here, kept out of git, and served by our own site.
// Licence: https://www.fontshare.com/licenses/itf-ffl
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";

const WEIGHTS = [500, 600];
const folder = new URL("../public/fonts/", import.meta.url);
const target = (weight) => new URL(`chillax-${weight}.woff2`, folder);

async function download(url) {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${url} returned ${response.status}`);
	return response;
}

const missing = WEIGHTS.filter((weight) => !existsSync(target(weight)));
if (missing.length) {
	await mkdir(folder, { recursive: true });
	for (const weight of missing) {
		const css = await (await download(`https://api.fontshare.com/v2/css?f[]=chillax@${weight}`)).text();
		const path = css.match(/url\('(\/\/[^']+\.woff2)'\)/)?.[1];
		if (!path) throw new Error(`No woff2 file found for Chillax ${weight}`);
		const font = await (await download(`https:${path}`)).arrayBuffer();
		await writeFile(target(weight), Buffer.from(font));
	}
	console.log(`Downloaded Chillax ${missing.join(", ")}`);
}
