---
name: next-best-practices
description: Next.js App Router rules for Server and Client Components, async request APIs, data fetching, caching, Server Actions, route handlers, errors, metadata and hydration, including the changes in version 16. Use when writing, reviewing or upgrading Next.js code. Not for folder structure or plain React rules.
---

# Next.js best practices

Check the `next` version in `package.json` first. Defaults differ between 15 and 16, and the installed
version decides, not this file.

## Server and Client Components

- A component is a Server Component unless its file, or a file that imports it, says `'use client'`.
- Put `'use client'` as deep in the tree as possible: on the button, not on the page.
- A Client Component cannot be `async`. Load data in a server parent and pass it down.
- Props from server to client must be serializable. Functions are not, except Server Actions. Prefer plain
  strings and numbers over class instances.
- To put server content inside a client wrapper, pass it as `children`.
- Add `import 'server-only'` to modules that use secrets or the database.

## Request data is asynchronous

`params`, `searchParams`, `cookies()`, `headers()` and `draftMode()` return promises. Version 15 still
allowed synchronous access with a warning; version 16 does not.

```tsx
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Order id={id} />;
}
```

## Fetching

- Fetch where the data is used, in Server Components. Do not call your own route handler from one; call
  the function behind it.
- Start independent requests together with `Promise.all`. Two `await`s in a row are a waterfall.
- Wrap slow parts in `<Suspense>` so the rest can stream.
- `useSearchParams` in a statically rendered route needs a `<Suspense>` boundary above it.

## Caching

- Nothing about a `fetch` tells you whether it is cached. State it: `cache`, `next.revalidate`, tags, or
  `'use cache'` when `cacheComponents` is enabled.
- After a write, invalidate what it changed. In version 16 `revalidateTag` takes a cache profile as second
  argument; use `updateTag` in a Server Action when the user must see their own write.
- Never cache per-user data under a shared key.

## Server Actions and route handlers

| Caller | Use |
|---|---|
| Your own form or button | Server Action |
| Webhook, mobile app, third party, public API | Route handler |
| Streaming or large uploads | Route handler |

A Server Action is a public endpoint. Check authentication, authorization and input in the action itself,
also when the page that shows the form is protected.

## Errors and navigation

- `error.tsx` is a Client Component and does not catch errors of the layout next to it. The root layout
  needs `global-error.tsx`.
- `redirect()` and `notFound()` work by throwing. Do not call them inside a `try` that catches everything.
- In version 16 every parallel route slot needs a `default.tsx`.
- `middleware.ts` is called `proxy.ts` in version 16. Use it for redirects and rewrites, not as the only
  authorization check.

## Hydration

The first client render must equal the server HTML. Usual causes of a mismatch: `Date.now()`,
`Math.random()`, locale formatting, reading `window` during render, invalid HTML nesting. Move the value
into an effect or compute it on the server.

## Assets and metadata

- `next/image` needs `width` and `height`, or `fill` with a sized parent and `sizes`.
- Load fonts with `next/font`, once, and share the instance.
- `metadata` and `generateMetadata` work in Server Components only.

## Sources

[App Router docs](https://nextjs.org/docs/app) ·
[Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
