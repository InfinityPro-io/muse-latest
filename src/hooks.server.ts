import { building } from "$app/environment";
import type { Handle, HandleServerError, ServerInit, HandleFetch } from "@sveltejs/kit";
import { initServer } from "$lib/server/hooks/init";
import { handleRequest } from "$lib/server/hooks/handle";
import { handleServerError } from "$lib/server/hooks/error";
import { handleFetchRequest } from "$lib/server/hooks/fetch";

export const init: ServerInit = async () => {
	if (building) return;
	return initServer();
};

export const handle: Handle = async (input) => {
	if (building) {
		// During static build, still replace %gaId% placeholder with empty string
		// to prevent the GA script from loading with an invalid ID
		return input.resolve(input.event, {
			transformPageChunk: ({ html }) => html.replace("%gaId%", ""),
		});
	}
	const { request, url } = input.event;
	const origin = request.headers.get("origin");
	if (origin && origin !== url.origin && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
		return new Response("Cross-origin request denied", {
			status: 403,
			headers: { "Cache-Control": "no-store" },
		});
	}

	// Pages and API results can both contain session-specific conversation data.
	const response = await handleRequest(input);
	const headers = new Headers(response.headers);
	headers.set("Cache-Control", "private, no-store");
	headers.set("Referrer-Policy", "same-origin");
	headers.set("X-Content-Type-Options", "nosniff");
	if (url.pathname.startsWith("/api/")) {
		headers.delete("Access-Control-Allow-Origin");
		headers.delete("Access-Control-Allow-Methods");
		headers.delete("Access-Control-Allow-Headers");
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
};

export const handleError: HandleServerError = async (input) => {
	if (building) throw input.error;
	return handleServerError(input);
};

export const handleFetch: HandleFetch = async (input) => {
	if (building) return input.fetch(input.request);
	return handleFetchRequest(input);
};
