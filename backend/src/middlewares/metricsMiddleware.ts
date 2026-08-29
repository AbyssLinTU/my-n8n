import { NextFunction, Request, Response } from "express";
import client from "prom-client"

const register = new client.Registry();

client.collectDefaultMetrics({
    register,
});


export const httpRequestDurationMicroseconds = new client.Histogram({
    name: 'myn8n_http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [register],
});



export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const start = performance.now();

    res.on('finish', () => {
        const duration = (performance.now() - start) / 1000;

        const route = req.route ? req.baseUrl + req.route.path : req.path;
        httpRequestDurationMicroseconds.observe({ method: req.method, route, status_code: res.statusCode }, duration);
    });

    next();
};

export const metricsHandler = async (_req: Request, res: Response) => {
    try {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    } catch (err) {
        res.status(500).end(err);
    }
};
