/** The Single templates: each is a branch of github.com/MassivDash/single. */
export const templates = ['vanilla', 'react', 'svelte', 'vue'] as const;
export type Template = (typeof templates)[number];

export const isTemplate = (value: string): value is Template =>
  (templates as readonly string[]).includes(value);

const branch = (template: Template) => (template === 'vanilla' ? 'main' : template);

export const tarballUrl = (template: Template): string =>
  `https://codeload.github.com/MassivDash/single/tar.gz/refs/heads/${branch(template)}`;
