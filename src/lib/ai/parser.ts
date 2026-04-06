import type { FileChange } from '../../types';

/**
 * Parse LLM output to extract file changes.
 * Looks for fenced code blocks with `// filename: /path/to/file.ext` on the first line.
 */
export function parseFileChanges(response: string): FileChange[] {
  const changes: FileChange[] = [];

  // Match fenced code blocks: ```lang\n// filename: /path\n...content...\n```
  const codeBlockRegex = /```(?:tsx?|jsx?|css|html|json|md)?\s*\n\s*\/\/\s*filename:\s*(.+?)\s*\n([\s\S]*?)```/g;

  let match;
  while ((match = codeBlockRegex.exec(response)) !== null) {
    let filePath = match[1].trim();
    const content = match[2].trim();

    // Normalize path - ensure it starts with /
    if (!filePath.startsWith('/')) {
      filePath = '/' + filePath;
    }

    // Skip empty content
    if (!content) continue;

    changes.push({
      path: filePath,
      content,
      action: 'create', // Sandpack treats create and update the same
    });
  }

  return changes;
}

/**
 * Strip code blocks from a response to get just the explanation text.
 */
export function stripCodeBlocks(response: string): string {
  return response
    .replace(/```(?:tsx?|jsx?|css|html|json|md)?\s*\n\s*\/\/\s*filename:\s*.+?\n[\s\S]*?```/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
