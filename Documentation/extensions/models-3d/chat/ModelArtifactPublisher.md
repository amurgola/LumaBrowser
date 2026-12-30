# ModelArtifactPublisher

`extensions/models-3d/chat/ModelArtifactPublisher.js`

Puts a saved model into the chat that asked for it, as an HTML artifact
([ModelArtifactDocument](ModelArtifactDocument.md)).

## Methods

- `new ModelArtifactPublisher({ artifacts })`: `artifacts()` gives the app's artifact store or null (default:
  [ChatArtifacts](ChatArtifacts.md)); a test seam.
- `publish({ record, chat, revises })`: saves the artifact, hands it to `chat.onArtifact` and returns it. Returns null
  outside a chat, or when the app has no artifact store.

With `revises`, the model becomes the next version of that artifact when it is one of ours: an HTML artifact of the
same conversation whose page frames this add-on's viewer. Any other id starts a new artifact. The id comes from the
chat model, and a wrong one must neither cost the user the part nor put a 3D version on an unrelated page.
