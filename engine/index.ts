// Linkproof check engine: plain TypeScript, no Forge imports.
// The HTTP fetcher is injected, so the Forge resolver, the tests and the site run the same code.
export { defaultConfig, type ChecksConfig, type Threshold } from "./config";
export { admitUrl, isInternalHost, isPrivateAddress, type Admission, type AdmitReason } from "./guard";
export { readMeta, decodeEntities, type PageMeta } from "./html";
export { Deadline, fetchChain, readCapped, type Fetcher, type FetchRequest, type FetchResponse, type HeaderBag, type Hop, type Resolver } from "./http";
export { imageSize, type ImageInfo } from "./image-size";
export { parseRobots, robotsAllows, productToken, type RobotsGroup } from "./robots";
export { checkUtm, editDistance, suggestKey } from "./utm";
export { checkNoindex, checkOgText, checkTwitterCard } from "./page-checks";
export { readPreview, type Preview } from "./preview";
export { checkOgImage, checkRobotsPreview } from "./remote-checks";
export { checkUrl, type CheckOptions, type Report } from "./run";
export { CHECK_IDS, worst, type CheckId, type CheckResult, type Finding, type Verdict } from "./result";
