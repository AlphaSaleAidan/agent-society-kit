guild: phone-vapi
Write `assistant.json`, a Vapi assistant config for the after-hours line of a vet clinic, from `clinic.md`:
`name`, `firstMessage` (25 words or fewer, says the clinic name), `model` with a system prompt in `model.messages[0]` (role system),
and a `transferCall` tool that transfers emergencies to the emergency partner number. The prompt must give the real opening hours,
tell the agent to transfer on the emergency signs listed, take a message (name, phone, pet, reason) otherwise, and never quote prices
or give medical advice. Use only facts in `clinic.md`.
