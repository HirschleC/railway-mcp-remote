import * as semver from "semver";
import { runRailwayCommand } from "./core";

let cachedVersion: string | null = null;
let versionCacheTime: number | null = null;
const VERSION_CACHE_DURATION = 5 * 60 * 1000;

export const getRailwayVersion = async (): Promise<string | null> => {
  if (
    cachedVersion &&
    versionCacheTime &&
    Date.now() - versionCacheTime < VERSION_CACHE_DURATION
  ) {
    return cachedVersion;
  }

  try {
    const { stdout } = await runRailwayCommand("railway --version");
    const version = semver.coerce(stdout);
    if (version) {
      cachedVersion = version.version;
      versionCacheTime = Date.now();
      return cachedVersion;
    }
  } catch (_error) {
    // Unable to determine version
  }

  return null;
};

export const clearVersionCache = (): void => {
  cachedVersion = null;
  versionCacheTime = null;
};

export const refreshRailwayVersion = async (): Promise<string | null> => {
  clearVersionCache();
  return getRailwayVersion();
};

export const compareVersions = (version1: string, version2: string): number => {
  return semver.compare(version1, version2);
};

export type CliFeatureSupport = {
  logs: {
    args: {
      lines: boolean;
      filter: boolean;
    };
  };
  deployment: {
    list: boolean;
  };
};

export const getCliFeatureSupport = async (): Promise<CliFeatureSupport> => {
  const version = await getRailwayVersion();

  const supportsLogFeatures = version ? semver.gte(version, "4.9.0") : false;
  const supportsDeploymentList = version ? semver.gte(version, "4.10.0") : false;

  return {
    logs: {
      args: {
        lines: supportsLogFeatures,
        filter: supportsLogFeatures,
      },
    },
    deployment: {
      list: supportsDeploymentList,
    },
  };
};
