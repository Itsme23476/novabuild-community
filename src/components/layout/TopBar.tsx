import { Download, Share2, Globe } from 'lucide-react';
import { useProjectStore } from '../../lib/store/projectStore';
import { Button } from '../shared/Button';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export function TopBar() {
  const projectName = useProjectStore((s) => s.projectName);
  const files = useProjectStore((s) => s.files);
  const setProjectName = useProjectStore((s) => s.setProjectName);

  const handleDownload = async () => {
    const zip = new JSZip();
    const src = zip.folder('src');

    // Add a package.json
    zip.file(
      'package.json',
      JSON.stringify(
        {
          name: projectName.toLowerCase().replace(/\s+/g, '-'),
          private: true,
          version: '0.0.1',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'vite build',
            preview: 'vite preview',
          },
          dependencies: {
            react: '^18.3.0',
            'react-dom': '^18.3.0',
          },
          devDependencies: {
            '@vitejs/plugin-react': '^4.3.0',
            vite: '^5.4.0',
            tailwindcss: '^3.4.0',
            autoprefixer: '^10.4.0',
            postcss: '^8.4.0',
          },
        },
        null,
        2
      )
    );

    // Add generated files
    for (const [path, content] of Object.entries(files)) {
      const cleanPath = path.startsWith('/') ? path.slice(1) : path;
      if (src) {
        src.file(cleanPath, content);
      }
    }

    // Add index.html
    zip.file(
      'index.html',
      `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
    );

    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, `${projectName.toLowerCase().replace(/\s+/g, '-')}.zip`);
  };

  return (
    <div
      className="flex items-center justify-between px-4 border-b border-border-default bg-bg-surface/50 backdrop-blur-sm"
      style={{ height: 48, flexShrink: 0 }}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <Globe size={14} className="text-primary" />
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="bg-transparent border-none outline-none text-sm font-medium text-text-primary placeholder:text-text-muted max-w-[200px]"
            placeholder="Project name..."
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          icon={<Share2 size={14} />}
          disabled
        >
          Share
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={<Download size={14} />}
          onClick={handleDownload}
          disabled={Object.keys(files).length === 0}
        >
          Download
        </Button>
      </div>
    </div>
  );
}
