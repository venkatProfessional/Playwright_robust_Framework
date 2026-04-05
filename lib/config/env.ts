import * as dotenv from 'dotenv';
import * as path from 'path';

export const getEnv = () => {
    dotenv.config({
        override: true,
        path: path.resolve(__dirname, `../../.env.${process.env.ENV || 'dev'}`)
    });
};
// Initialize env
getEnv();

export default class Env {
    public static readonly BASE_URL = process.env.BASE_URL;
    public static readonly USERNAME = process.env.USERNAME;
    public static readonly PASSWORD = process.env.PASSWORD;
    
    // Database mapping strings (e.g., 'postgres://user:password@localhost:5432/mydb')
    public static readonly DB_CONNECTION_STRING = process.env.DB_CONNECTION_STRING || "mock_connection_string";
}
