import { env } from '$env/dynamic/private';
import { getFeedbackObjects } from '$lib/utils';
import { sendViaSequenzy } from './sequenzy-client';

const sendSequenzyEmail = async (options: {
	from: string;
	to: string;
	subject: string;
	html: string;
}) => {
	const apiKey = env.SEQUENZY_API_KEY;
	if (!apiKey) {
		console.error('SEQUENZY_API_KEY is not configured');
		return getFeedbackObjects([
			{
				type: 'error',
				title: 'Error sending email',
				message: 'Email provider is not configured.'
			}
		]);
	}

	try {
		await sendViaSequenzy(options, {
			apiKey,
			apiUrl: env.SEQUENZY_API_URL
		});

		console.log('Email sent successfully');

		return getFeedbackObjects([
			{
				type: 'success',
				title: 'Email sent successfully',
				message: 'Check your inbox for the email.'
			}
		]);
	} catch (err) {
		console.error(err);

		return getFeedbackObjects([
			{
				type: 'error',
				title: 'Error sending email',
				message: 'An unknown error occurred while sending the email. Please try again later.'
			}
		]);
	}
};

export { sendSequenzyEmail };
