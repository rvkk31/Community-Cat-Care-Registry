import { FetchLike, HttpsApi } from "./client/api";
import { Dashboard } from "./dashboard";

/**
 * Starts the dashboard on a page. src/browser.ts calls this with the real
 * document and the browser's fetch
 *
 * @param {Document} document the page, which must contain the elements README.md names
 * @param {FetchLike} fetchLike the function to send requests with
 * @returns {Promise<void>} settles once the picker is filled and the first station's day is
 *   shown; rejects if the page is missing a contract element
 */
export async function wire(document: Document, fetchLike: FetchLike): Promise<void> {
	const dashboard: Dashboard = new Dashboard(document, new HttpsApi(fetchLike));
	await dashboard.start();
}
