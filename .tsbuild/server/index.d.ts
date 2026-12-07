import http from "node:http";
export declare function createServer(): http.Server<typeof http.IncomingMessage, typeof http.ServerResponse>;
