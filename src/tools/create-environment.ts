import z from "zod";
import { createRailwayEnvironment } from "../cli";
import type { CreateEnvironmentOptions } from "../cli/environments";
import { createToolResponse } from "../utils";

export const createEnvironmentTool = {
	name: "create-environment",
	title: "Create Environment",
	description:
		"Create a new Railway environment for the currently linked project. Optionally duplicate an existing environment and set service variables.",
	inputSchema: {
		workspacePath: z
			.string()
			.describe(
				"The path to the workspace where the environment should be created",
			),
		environmentName: z.string().describe("The name for the new environment"),
		duplicateEnvironment: z
			.string()
			.optional()
			.describe("The name of the environment to duplicate (optional)"),
		serviceVariables: z
			.array(
				z.object({
					service: z.string().describe("The service name"),
					variable: z.string().describe("The variable to set"),
				}),
			)
			.optional()
			.describe("Service variables to set in the new environment (optional)"),
	},
	handler: async ({
		workspacePath,
		environmentName,
		duplicateEnvironment,
		serviceVariables,
	}: CreateEnvironmentOptions) => {
		try {
			const result = await createRailwayEnvironment({
				workspacePath,
				environmentName,
				duplicateEnvironment,
				serviceVariables,
			});
			return createToolResponse(
				`✅ Successfully created Railway environment "${environmentName}":\n\n${result}`,
			);
		} catch (error: unknown) {
			const errorMessage =
				error instanceof Error ? error.message : "Unknown error occurred";
			return createToolResponse(
				"❌ Failed to create Railway environment\n\n" +
					`**Error:** ${errorMessage}\n\n` +
					"**Next Steps:**\n" +
					"• Ensure you have a Railway project linked\n" +
					"• Check that the environment name is valid and unique\n" +
					"• Verify you have permissions to create environments\n" +
					"• Run `railway link` to ensure proper project connection",
			);
		}
	},
};
