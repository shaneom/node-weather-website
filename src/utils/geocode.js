const https = require('https');

const geocode = (address, callback) => {
    const accessToken = process.env.MAPBOX_ACCESS_TOKEN;

    if (!accessToken) {
        return callback('Location services are not configured.');
    }

    if (typeof address !== 'string' || !address.trim() || address.length > 200) {
        return callback('Please provide a valid address.');
    }

    const url = 'https://api.mapbox.com/geocoding/v5/mapbox.places/' +
        encodeURIComponent(address.trim()) + '.json?access_token=' + encodeURIComponent(accessToken);

    const request = https.get(url, (response) => {
        let data = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => {
            if (response.statusCode < 200 || response.statusCode >= 300) {
                return callback('Unable to connect to location services. Please try again.');
            }

            let body;
            try {
                body = JSON.parse(data);
            } catch (error) {
                return callback('Location services returned an invalid response.');
            }

            if (!body || !Array.isArray(body.features) || !body.features.length ||
                !Array.isArray(body.features[0].center) || body.features[0].center.length < 2) {
                return callback('Unable to find location. Try another search.');
            }

            callback(undefined, {
                longitude: body.features[0].center[0],
                latitude: body.features[0].center[1],
                location: body.features[0].place_name
            });
        });
    });

    request.setTimeout(10000, () => request.destroy());
    request.on('error', () => callback('Unable to connect to location services. Please try again.'));
};

module.exports = geocode;
