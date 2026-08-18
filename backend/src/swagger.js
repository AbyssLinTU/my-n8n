import swaggerJsdoc from 'swagger-jsdoc';
export const spec = swaggerJsdoc({ definition: { openapi: '3.0.0', info: { title: 'my-n8n API', version: '1.0.0' } }, apis: ['./src/**/*.js'] });
