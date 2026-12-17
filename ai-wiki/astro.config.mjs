// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';

// https://astro.build/config
export default defineConfig({
	site: 'https://ai-wiki.cmd.page',
	integrations: [
		// mermaid는 starlight보다 앞에 둬야 코드 블록을 그림으로 바꾼다.
		mermaid({
			theme: 'default',
			autoTheme: true,
			// Mermaid 12 기본값(120px)은 한글 라벨을 단어 중간에서 끊는다
			mermaidConfig: { flowchart: { wrappingWidth: 240 } },
		}),
		starlight({
			title: 'AI Wiki',
			description: 'AI 개념과 cmd·CLI 명령어를 그림으로 정리한 위키',
			defaultLocale: 'root',
			locales: { root: { label: '한국어', lang: 'ko' } },
			lastUpdated: true,
			sidebar: [
				{ label: 'AI 개념', items: [{ autogenerate: { directory: 'ai' } }] },
				{ label: 'Windows cmd', items: [{ autogenerate: { directory: 'cli/cmd' } }] },
				{ label: '공통 CLI', items: [{ autogenerate: { directory: 'cli/common' } }] },
				{ label: 'bash', items: [{ autogenerate: { directory: 'cli/bash' } }] },
			],
		}),
	],
});
