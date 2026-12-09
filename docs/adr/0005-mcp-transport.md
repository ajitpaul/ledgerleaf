# ADR 0005: Stateless MCP sandbox transport

Start with JSON responses on a dedicated Streamable HTTP endpoint, without sessions, SSE streams, server-initiated requests or batching. Local development uses the existing separate agent bearer credential; hosted Access mode does not accept this credential. OAuth resource metadata and external token verification are a separate prerequisite to opening a hosted MCP route. No tool can approve imports. This is a limited protocol implementation, not a claim of full MCP conformance or ChatGPT compatibility.
