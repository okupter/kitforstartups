import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { sendViaSequenzy } from './sequenzy-client';

describe('sendViaSequenzy', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('posts transactional HTML payload to Sequenzy API', async () => {
		let capturedUrl = '';
		let capturedInit: RequestInit | undefined;

		globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
			capturedUrl = String(input);
			capturedInit = init;
			return new Response(JSON.stringify({ success: true, emailSendId: 'send_123' }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}) as typeof fetch;

		const result = await sendViaSequenzy(
			{
				from: 'App <noreply@example.com>',
				to: 'user@example.com',
				subject: 'Verify your email',
				html: '<p>Verify</p>'
			},
			{ apiKey: 'sq_test_key' }
		);

		assert.equal(result.emailSendId, 'send_123');
		assert.equal(capturedUrl, 'https://api.sequenzy.com/api/v1/transactional/send');
		assert.equal(capturedInit?.method, 'POST');
		assert.equal(
			(capturedInit?.headers as Record<string, string>).Authorization,
			'Bearer sq_test_key'
		);
		assert.deepEqual(JSON.parse(String(capturedInit?.body)), {
			to: 'user@example.com',
			from: 'App <noreply@example.com>',
			subject: 'Verify your email',
			body: '<p>Verify</p>'
		});
	});

	it('throws on API failure without leaking key', async () => {
		globalThis.fetch = (async () =>
			new Response(JSON.stringify({ success: false, error: 'Invalid key' }), {
				status: 401,
				headers: { 'Content-Type': 'application/json' }
			})) as typeof fetch;

		await assert.rejects(
			() =>
				sendViaSequenzy(
					{
						from: 'noreply@example.com',
						to: 'user@example.com',
						subject: 'Fail',
						html: '<p>Fail</p>'
					},
					{ apiKey: 'sq_secret_token' }
				),
			(err: unknown) => {
				const msg = err instanceof Error ? err.message : String(err);
				assert.match(msg, /401/);
				assert.ok(!msg.includes('sq_secret_token'));
				return true;
			}
		);
	});
});
