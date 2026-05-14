import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const getRailwayAuthToken = (): string => {
	// Check environment variable first (used in remote/hosted deployments)
	if (process.env.RAILWAY_TOKEN) {
		return process.env.RAILWAY_TOKEN;
	}

	const homeDir = homedir();
	const configPath = join(homeDir, ".railway", "config.json");

	try {
		const configData = readFileSync(configPath, "utf-8");
		const config = JSON.parse(configData);

		if (config.user?.token) {
			return config.user.token;
		}
	} catch {
		throw new Error(
			"Railway config file not found or invalid. Set RAILWAY_TOKEN env var or run 'railway login'",
		);
	}

	throw new Error(
		"No Railway authentication token found. Set RAILWAY_TOKEN environment variable or run 'railway login'",
	);
};
