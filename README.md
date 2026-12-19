---
title: Muse Glimmer 1.5 Chat
emoji: 💬
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
thumbnail: https://huggingface.co/spaces/townbox/glimmer-free/resolve/main/static/chatui/muse-glimmer-1-5-v1.jpg
license: apache-2.0
models:
  - meta-models/Muse-Glimmer-1.5-30B
short_description: Chat with Muse Glimmer 1.5 30B using text and images
---

# Muse Glimmer 1.5 Chat

[Open chat](https://townbox-glimmer-free.hf.space) · [Model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B) · [Privacy](https://townbox-glimmer-free.hf.space/privacy)

This public demo runs [Hugging Face Chat UI](https://github.com/huggingface/chat-ui/tree/a9085f0c826092600f5eabefacfac4e97ef7f2d9) with an authenticated Hugging Face Inference Endpoint serving Meta's native BF16 checkpoint. You can ask about text and images, upload documents and adjust thinking effort. The model's default effort is extra high. Select low for quicker replies.

Artifacts are on by default for interactive pages, diagrams and documents. You can turn them off in **Settings → Muse Glimmer 1.5 30B → Artifacts**. Avoid entering sensitive information in generated previews.

The chat uses temporary storage. Conversations may disappear after a restart. Avoid sharing sensitive information. The demo limits each session and IP address to 12 messages per minute and each reply to 65,536 tokens including reasoning.

## Deployment

The Dockerfile verifies a pinned upstream source archive and builds it with its lockfile and the overrides in this repository. A local MongoDB listens only on loopback. The server calls an authenticated Glimmer relay so that this shared Space never holds a Hugging Face account credential.

To duplicate this app, set the runtime variable `OPENAI_BASE_URL` to your own OpenAI-compatible base URL ending in `/v1` and add its key as a Space **secret** named `OPENAI_API_KEY`. The app uses `GET /models` for model discovery and `POST /chat/completions` for replies. Update `MODELS` if you serve another model. Duplicates do not inherit secrets.
