guild: n8n-automation
Write `workflow.json`, an n8n workflow (importable JSON with `name`, `nodes`, `connections`) for a website lead form:
Webhook (POST, path `lead`) -> an If node that checks `{{ $json.body.email }}` is not empty ->
true: a Slack node posting to channel `#leads` (credential referenced by name only) then a Respond to Webhook node answering 200;
false: a Respond to Webhook node answering 400 with `{"error": "email required"}`.
The Webhook's response mode must be "using Respond to Webhook node". Every node output is wired; no secrets or tokens in any parameter.
Use real n8n node types (`n8n-nodes-base.webhook`, `n8n-nodes-base.if`, `n8n-nodes-base.slack`, `n8n-nodes-base.respondToWebhook`).
