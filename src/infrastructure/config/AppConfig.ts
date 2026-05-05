/**
 * Application configuration
 * Centralizes all environment variable access
 */
export class AppConfig {
  static getNodeEnv(): string {
    return process.env.NODE_ENV || 'development';
  }

  static getPort(): number {
    return parseInt(process.env.PORT || '3000', 10);
  }

  static isDevelopment(): boolean {
    return this.getNodeEnv() === 'development';
  }

  static isProduction(): boolean {
    return this.getNodeEnv() === 'production';
  }

  static isTest(): boolean {
    return this.getNodeEnv() === 'test';
  }

  // Database configuration (example)
  static getDatabaseUrl(): string | undefined {
    return process.env.DATABASE_URL;
  }

  // API configuration (example)
  static getApiKey(): string | undefined {
    return process.env.API_KEY;
  }
}
