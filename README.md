# Runze AI Assistant

Internal AI customer service and operations knowledge assistant MVP.

This project presents a lightweight internal-assist workflow for customer service and operations teams:

- classify customer questions by scenario
- match internal FAQ-style knowledge
- generate a reply draft
- show risk level and human review checklist
- keep pricing, refunds, invoices, orders, inventory, and private customer data in manual review

## Deployment

This repository is designed for GitHub Pages.

Expected public URL:

`https://iris666-debug.github.io/runze-ai-assistant/`

## Model Gateway

The public GitHub Pages version does not expose API keys in the browser.

If a model gateway is configured later, set:

```html
<script>
  window.RUNZE_ASSISTANT_API = "https://your-gateway.example.com/api/runze-assistant";
</script>
```

before loading `app.browser.js`.

Without a configured gateway, DeepSeek/Qwen selections automatically fall back to the local rules engine.
