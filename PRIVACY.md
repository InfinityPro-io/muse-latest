# Glimmer chat privacy

This public demo uses a browser session cookie to keep your conversations separate. You do not need a Hugging Face account to use it.

Messages, images, files and conversation history are stored in the Space's local MongoDB. Storage is temporary and may be cleared when the Space restarts. To remove a conversation, use its delete option in the sidebar. Only share a conversation link if you want others with the link to read it.

The chat server sends your conversation and supported attachments through an authenticated relay to a Hugging Face Inference Endpoint in the United States running Muse Glimmer 1.5. The relay does not save request or response bodies. The chat server uses session and network information to apply rate limits. Avoid entering sensitive or confidential information.

If you connect a tool, the external tool service may receive data you give it. No external tool server is preconfigured.
