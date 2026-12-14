# Security Specification — Al-Noor Sanctuary Community Posts

## 1. Data Invariants
1. **PII Isolation**: User email addresses reside exclusively inside `/users/{userId}` and are readable only by the authenticated owner (`request.auth.uid == userId`). Public `/communityPosts/{postId}` and `/comments/{commentId}` documents never contain `email`, `phone`, or private tokens.
2. **Identity Integrity**: Every created `communityPosts`, `likes`, and `comments` document must bind `authorUid` (or `uid`) strictly to `request.auth.uid`, require `request.auth.token.email_verified == true`, and forbid mutating `authorUid` or `createdAt` after creation.
3. **Zero Unbounded / Unvalidated Blobs**: String fields enforce strict `minLength`/`maxLength` limits (`title <= 140`, `body <= 4000`, `mediaUrl <= 1000`, `text <= 1000`), document IDs match `^[a-zA-Z0-9_\-]+$` and `<= 128` chars, and no binary media or base64 blobs are permitted in Firestore.
4. **Atomic Engagement Counters**: Creating or deleting a `/likes/{userId}` document MUST atomically update `likesCount` (`+1` / `-1`) on the parent `/communityPosts/{postId}` using `getAfter(...)` + `get(...)` + `existsAfter(...)` verification, preventing counter spoofing (`likesCount = 9999`) and orphan likes. Comment creation strictly requires parent `/communityPosts/{postId}` existence.
5. **No Blanket List Delegation**: Every `allow list` rule evaluates `resource.data` directly (`resource.data.visibility == 'public'` for posts/comments) and `/users` disallows `list` completely.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated Post Create**: Unauthenticated client attempts `create` on `/communityPosts/post1`.
2. **Unverified Email Spoof**: Signed-in user with `email_verified: false` (even with admin email `moulida86@gmail.com`) attempts `create`/`delete` on `/communityPosts`.
3. **Author UID Impersonation**: User `uidA` creates `/communityPosts/post1` with `authorUid: "uidB"`.
4. **Shadow / Ghost Field Injection**: User creates `/communityPosts/post1` with extra undocumented field `{ isFeatured: true }` or `{ isAdmin: true }`.
5. **User Role Escalation**: User creates or updates `/users/{uidA}` with `role: "admin"` instead of `"member"`.
6. **PII Cross-User Read**: Signed-in user `uidB` attempts `get` on `/users/{uidA}` or `list` on `/users`.
7. **ID Poisoning**: Client attempts to create `/communityPosts/` with a 400-character document ID or invalid characters `bad/id$1`.
8. **Post Body Overflow (DoW)**: Client attempts to write a `body` field of 50,000 characters or `mediaUrl` containing `javascript:alert(1)`.
9. **Client Timestamp Forgery**: Client creates `/communityPosts/post1` with backdated `createdAt` instead of `request.time`.
10. **Non-Author Edit / Counter Tampering**: Non-author `uidB` updates `title` or `body` of `uidA`'s post, OR author directly sets `likesCount: 9999` without an atomic like record.
11. **Standalone Counterless Like Spoof**: User writes `/communityPosts/{postId}/likes/{uidB}` without atomically incrementing `likesCount` by `+1` on parent post.
12. **Subcollection Orphan Write**: User writes `/communityPosts/nonexistentPost/comments/c1` where parent post does not exist.
