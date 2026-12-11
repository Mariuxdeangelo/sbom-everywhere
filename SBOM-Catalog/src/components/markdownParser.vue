<script lang="ts" setup>
import { ref, watch } from "vue";
import axios from 'axios';
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import DOMPurify from "dompurify";
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import plaintext from 'highlight.js/lib/languages/plaintext';
import shell from 'highlight.js/lib/languages/shell';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import { useMainStore } from "../stores/mainStore";

// Only the languages that descriptions actually use are bundled; register more here if needed.
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('json', json);
hljs.registerLanguage('plaintext', plaintext);
hljs.registerLanguage('shell', shell);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('yaml', yaml);

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext';
      return hljs.highlight(code, { language }).value;
    }
  })
);

const NO_DESCRIPTION = '*No description available*';

const mdres = ref<string>('');
const store = useMainStore();

// Guards against an older, slower request overwriting the description of a newer selection.
let latestRequest = 0;

function render(markdown: string) {
  // Descriptions come from contributed data; sanitize before handing the HTML to v-html.
  mdres.value = DOMPurify.sanitize(marked.parse(markdown, { async: false }) as string);
}

async function loadDescription() {
  const request = ++latestRequest;
  const tool = store.selectedObject;

  if (tool) {
    render(tool.Summary || NO_DESCRIPTION);
    return;
  }

  // Not a tool (e.g. "HowTo" or a category node): look for public/descriptions/<name>.md
  let markdown = NO_DESCRIPTION;
  try {
    const response = await axios.get(`descriptions/${store.activeSelection}.md`, { responseType: 'text' });
    // SPA dev servers/hosts may answer missing files with index.html and status 200.
    if (!String(response.headers['content-type'] ?? '').includes('text/html')) {
      markdown = response.data;
    }
  } catch {
    // no description file for this selection
  }
  if (request === latestRequest) {
    render(markdown);
  }
}

watch([() => store.activeSelection, () => store.selectedObject], loadDescription, { immediate: true });
</script>

<template>
  <!-- Rendered from repository markdown (data.yaml Summary / public/descriptions) and sanitized with DOMPurify. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div v-html="mdres" />
</template>
