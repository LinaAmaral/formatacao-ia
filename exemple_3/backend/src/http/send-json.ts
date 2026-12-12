import { ServerResponse } from 'node:http';

const sendJson = (res: ServerResponse, status: number, body: unknown): void => {
    res.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify(body));
};

export default sendJson;
