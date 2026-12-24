# ReWear — Community Clothing Exchange

A hackathon prototype for swapping and listing pre-owned clothing, with a points-based exchange concept.

## Stack

Next.js, React, TypeScript, Tailwind CSS and Supabase.

## Local development

```sh
npm ci
npm run dev
```

Set the public Supabase URL and anonymous key outside source control. Review the database schema in `database/` before using an isolated development project. The administrator area now requires authenticated server-verified `app_metadata.role=admin` (set only through a trusted admin process); client demo credentials are disabled.

Verify database policies, storage access, swap and points authorization, and all admin mutations before deployment. The existing Next.js 14 release requires a planned upgrade to a supported version; this branch does not perform that compatibility migration.

## Team BurgerOS (4200)

Team lead: Tejasvi Kesarwani. Team members: Anant Singhal, Aditya Singh, Aaditya Singhal. [Original repository](https://github.com/Tez2213/ReWear).
