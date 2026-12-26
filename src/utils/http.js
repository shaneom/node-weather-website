const https = require('https');

const getJson = (url, callback) => {
    const request = https.get(url, (response) => {
        let data = '';

        response.setEncoding('utf8');
        response.on('data', (chunk) => {
            data += chunk;
        });

        response.on('end', () => {
            if (response.statusCode < 200 || response.statusCode >= 300) {
                return callback(new Error('External service returned HTTP ' + response.statusCode));
            }

            try {
                callback(undefined, JSON.parse(data));
            } catch (error) {
                callback(new Error('External service returned invalid JSON'));
            }
        });
    });

    request.setTimeout(10000, () => {
        request.destroy(new Error('External service request timed out'));
    });

    request.on('error', (error) => callback(error));
};

module.exports = getJson;
