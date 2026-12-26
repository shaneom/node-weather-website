const https = require('https');

const forecast = (latitude, longitude, callback) => {
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
        return callback('Weather services are not configured.');
    }

    if (typeof latitude !== 'number' || !isFinite(latitude) || latitude < -90 || latitude > 90 ||
        typeof longitude !== 'number' || !isFinite(longitude) || longitude < -180 || longitude > 180) {
        return callback('A valid location is required to get the forecast.');
    }

    const url = 'https://api.darksky.net/forecast/' + encodeURIComponent(apiKey) +
        '/' + latitude + ',' + longitude + '?units=si';

    const request = https.get(url, (response) => {
        let data = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => {
            if (response.statusCode < 200 || response.statusCode >= 300) {
                return callback('Unable to retrieve weather information. Please try again.');
            }

            let body;
            try {
                body = JSON.parse(data);
            } catch (error) {
                return callback('Weather services returned an invalid response.');
            }

            if (!body || body.error || !body.currently ||
                !body.daily || !Array.isArray(body.daily.data) || !body.daily.data[0]) {
                return callback('Unable to retrieve weather information. Please try again.');
            }

            const today = body.daily.data[0];
            const current = body.currently;
            if (typeof today.summary !== 'string' ||
                typeof current.temperature !== 'number' ||
                typeof today.temperatureHigh !== 'number' ||
                typeof today.temperatureLow !== 'number' ||
                typeof current.precipProbability !== 'number') {
                return callback('Weather services returned an incomplete response.');
            }

            callback(undefined, today.summary + ' It is currently ' + current.temperature +
                ' degrees outside. The high today is ' + today.temperatureHigh +
                ' with a low of ' + today.temperatureLow + '. There is a ' +
                (current.precipProbability * 100) + '% chance of rain.');
        });
    });

    request.setTimeout(10000, () => request.destroy());
    request.on('error', () => callback('Unable to connect to weather services. Please try again.'));
};

module.exports = forecast;
