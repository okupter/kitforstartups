const DEFAULT_SEQUENZY_API_URL = 'https://api.sequenzy.com/api/v1/transactional/send';

export interface SequenzyEmailPayload {
	from: string;
	to: string | string[];
	subject: string;
	html: string;
}

export async function sendViaSequenzy(
	payload: SequenzyEmailPayload,
	options: { apiKey: string; apiUrl?: string }
): Promise<{ emailSendId?: string }> {
	const endpoint = options.apiUrl?.trim() || DEFAULT_SEQUENZY_API_URL;
	const response = await fetch(endpoint, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${options.apiKey}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			to: payload.to,
			from: payload.from,
			subject: payload.subject,
			body: payload.html
		})
	});

	const data = (await response.json().catch(() => null)) as {
		success?: boolean;
		emailSendId?: string;
		error?: string;
	} | null;

	if (!response.ok || data?.success === false) {
		throw new Error(`Sequenzy API error (${response.status}): ${data?.error ?? 'Request failed'}`);
	}

	return { emailSendId: data?.emailSendId };
}
