export interface WebProjectFileInput {
  htmlCode: string
  cssCode?: string
  jsCode?: string
  files?: Record<string, string>
}
export function buildWebProjectFiles(input: WebProjectFileInput): Record<string, string>
