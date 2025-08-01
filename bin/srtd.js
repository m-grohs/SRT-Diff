#! /usr/bin/env node
'use strict';

import { input } from '@inquirer/prompts';

// Function to parse SRT timestamp into milliseconds
function parseSRTTimestamp(timestamp) {
	const parts = timestamp.split(':');
	let hours = 0,
		minutes,
		rest;

	// Handle both "MM:SS,mmm" and "HH:MM:SS,mmm" formats
	if (parts.length === 2) {
		[minutes, rest] = parts;
	} else if (parts.length === 3) {
		[hours, minutes, rest] = parts;
	} else {
		throw new Error('Invalid timestamp format.');
	}

	const [seconds, milliseconds] = rest.split(',');
	return (
		parseInt(hours || 0, 10) * 3600000 +
		parseInt(minutes, 10) * 60000 +
		parseInt(seconds, 10) * 1000 +
		parseInt(milliseconds, 10)
	);
}

// Function to format milliseconds back to SRT timestamp
function formatSRTTimestamp(ms) {
	const hours = Math.floor(ms / 3600000);
	ms %= 3600000;
	const minutes = Math.floor(ms / 60000);
	ms %= 60000;
	const seconds = Math.floor(ms / 1000);
	const milliseconds = ms % 1000;

	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
		2,
		'0'
	)},${String(milliseconds).padStart(3, '0')}`;
}

// Main function
(async () => {
	try {
		// Prompt for the first timestamp
		const originalTimestamp = await input({
			message: 'Enter the original SRT timestamp (format: MM:SS,mmm or HH:MM:SS,mmm):',
			validate: (value) =>
				/^(\d{2}:\d{2},\d{3}|\d{2}:\d{2}:\d{2},\d{3})$/.test(value) ||
				'Invalid format. Use MM:SS,mmm or HH:MM:SS,mmm.'
		});

		// Prompt for the second timestamp
		const newTimestamp = await input({
			message: 'Enter the new SRT timestamp (format: MM:SS,mmm or HH:MM:SS,mmm):',
			validate: (value) =>
				/^(\d{2}:\d{2},\d{3}|\d{2}:\d{2}:\d{2},\d{3})$/.test(value) ||
				'Invalid format. Use MM:SS,mmm or HH:MM:SS,mmm.'
		});

		// Parse timestamps into milliseconds
		const originalMs = parseSRTTimestamp(originalTimestamp);
		const newMs = parseSRTTimestamp(newTimestamp);

		// Calculate the difference
		const differenceMs = newMs - originalMs;

		// Format the difference back to SRT timestamp
		const formattedDifference = formatSRTTimestamp(Math.abs(differenceMs));

		// Display the result
		console.log(
			`The difference between the timestamps is: ${formattedDifference} / ${differenceMs} ms (${
				differenceMs >= 0 ? 'ahead' : 'behind'
			})`
		);
	} catch (error) {
		console.error('An error occurred:', error.message);
	}
})();
