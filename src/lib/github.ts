export const GITHUB_OWNER = "Noahscratch493";
export const GITHUB_REPO = "raspiai";

export const GITHUB_REPO_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
export const GITHUB_STARGAZERS_URL = `${GITHUB_REPO_URL}/stargazers`;
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`;
export const GITHUB_NEW_ISSUE_URL = `${GITHUB_REPO_URL}/issues/new`;
export const GITHUB_LICENSE_URL = `${GITHUB_REPO_URL}/blob/main/LICENSE`;
export const GITHUB_CLONE_URL = `${GITHUB_REPO_URL}.git`;
export const GITHUB_API_REPO_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;

/** Props every outbound GitHub link must carry so it opens in its own tab. */
export const GITHUB_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
