import {
	MessageUpdateType,
	type MessageFinalAnswerUpdate,
	type MessageUpdate,
} from "$lib/types/MessageUpdate";

type Start = (retry: boolean, signal: AbortSignal) => AsyncIterable<MessageUpdate>;

/** A finish event is required. EOF alone is not evidence that an answer is complete. */
export async function* recoverGlimmer(
	start: Start,
	signal: AbortSignal
): AsyncGenerator<MessageUpdate> {
	let prefix = "";
	for (const retry of [false, true]) {
		if (signal.aborted) return;
		const idle = new AbortController();
		// Allow long prompts to prefill. After the first token, monitor inactivity
		// rather than total duration so a healthy long answer can keep streaming.
		let timer = setTimeout(() => idle.abort(), 360_000);
		let streamed = "";
		let final: MessageFinalAnswerUpdate | undefined;
		try {
			for await (const event of start(retry, AbortSignal.any([signal, idle.signal]))) {
				if (signal.aborted) return;
				if (event.type === MessageUpdateType.FinalAnswer) {
					final = event;
					break;
				}
				if (event.type === MessageUpdateType.Stream) {
					if (!event.token) continue;
					if (!streamed) {
						clearTimeout(timer);
						timer = setTimeout(() => idle.abort(), 120_000);
					} else {
						timer.refresh();
					}
					streamed += event.token;
				}
				yield event;
			}
		} catch (error) {
			if (signal.aborted) return;
			// Preserve normal request errors (e.g. validation and rate limits).
			if (!streamed && !idle.signal.aborted && !retry) throw error;
		} finally {
			clearTimeout(timer);
		}
		if (signal.aborted) return;

		let text = final?.text ?? streamed;
		if (streamed.trimEnd() === text) text = streamed;
		let visible = text.trim();
		if (visible.startsWith("<think>")) {
			if (!visible.includes("</think>")) text += "</think>";
			visible = text.slice(text.indexOf("</think>") + "</think>".length).trim();
		}

		// Include a final delta delivered on the same chunk as the finish reason.
		// Interrupted turns retain the streamed text on the client.
		if (text.length > streamed.length && text.startsWith(streamed)) {
			yield { type: MessageUpdateType.Stream, token: text.slice(streamed.length) };
		}
		if (!visible && !retry) {
			prefix = text;
			yield {
				type: MessageUpdateType.Notice,
				text: "Glimmer stopped before answering. Retrying once with less thinking…",
			};
			continue;
		}

		const interrupted = !visible || !final || final.interrupted;
		if (interrupted) {
			yield {
				type: MessageUpdateType.Notice,
				text: !visible
					? "Glimmer could not finish an answer after retrying. Try a smaller request."
					: final?.interrupted
						? "Glimmer reached the reply limit, including thinking. Your partial answer is saved."
						: "The stream stopped before the reply finished. Your partial answer is saved.",
			};
		}
		yield { type: MessageUpdateType.FinalAnswer, text: prefix + text, interrupted };
		return;
	}
}
