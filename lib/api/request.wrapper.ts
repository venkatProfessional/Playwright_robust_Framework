import { APIRequestContext, APIResponse } from '@playwright/test';
import logger from '../logger/logger';

export class RequestWrapper {
    constructor(private request: APIRequestContext) {}

    async get(url: string, params?: { [key: string]: string | number | boolean }, headers?: { [key: string]: string }): Promise<APIResponse> {
        logger.info(`GET request to ${url}`);
        const response = await this.request.get(url, { params, headers });
        this.logResponse(response);
        return response;
    }

    async post(url: string, data: object, headers?: { [key: string]: string }): Promise<APIResponse> {
        logger.info(`POST request to ${url}`);
        const response = await this.request.post(url, { data, headers });
        this.logResponse(response);
        return response;
    }

    async put(url: string, data: object, headers?: { [key: string]: string }): Promise<APIResponse> {
        logger.info(`PUT request to ${url}`);
        const response = await this.request.put(url, { data, headers });
        this.logResponse(response);
        return response;
    }

    async delete(url: string, headers?: { [key: string]: string }): Promise<APIResponse> {
        logger.info(`DELETE request to ${url}`);
        const response = await this.request.delete(url, { headers });
        this.logResponse(response);
        return response;
    }

    private async logResponse(response: APIResponse) {
        const status = response.status();
        const url = response.url();
        logger.info(`Response from ${url}: ${status}`);
        if (!response.ok()) {
            logger.error(`Request failed with status ${status}`);
            try {
                 const body = await response.text();
                 logger.error(`Response body: ${body}`);
            } catch (e) {
                 logger.error('Could not read response body');
            }
        }
    }
}
