import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { sendTestEmail } from '$lib/emails/mailhog';
import { sendResendEmail } from '$lib/emails/resend';
import { sendSequenzyEmail } from '$lib/emails/sequenzy';

const sendEmail = async (options: { from: string; to: string; subject: string; html: string }) => {
	if (dev) {
		return await sendTestEmail(options);
	}
	const provider = env.EMAIL_PROVIDER?.toLowerCase();
	const useSequenzy =
		provider === 'sequenzy' ||
		(provider !== 'resend' && Boolean(env.SEQUENZY_API_KEY && !env.RESEND_API_KEY));
	if (useSequenzy) {
		return await sendSequenzyEmail(options);
	}
	return await sendResendEmail(options);
};

export { sendEmail };
