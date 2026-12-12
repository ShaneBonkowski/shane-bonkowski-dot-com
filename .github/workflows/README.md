# Deploying to Firebase

Each push to `main` starts [deploy-website.yml](deploy-website.yml), including a merge into `main`. This YAML file tells GitHub Actions when to run and which commands to execute on a fresh Ubuntu runner.

1. Check out the repository, set up Node.js 22, and install dependencies with `npm ci`. This uses the versions recorded in `package-lock.json` so the build is reproducible. Install the Firebase CLI to publish the finished site.
2. Run `npm run build`. The `prebuild` script runs ESLint and the architecture tests. A lint error or failed test stops deployment.
3. Next.js exports the site to `out/`. The `postbuild` script generates `out/feed.xml` and `out/sitemap.xml`. Both files must be generated successfully before deployment continues.
4. Remove PNGs, Markdown files, and other development files from `out/`. The source files in `public/` stay intact. A PNG can work on the development server and disappear on the live site because this cleanup happens only in the workflow. Use [WebP paths](../../public/README.md) for published images.
5. Deploy the remaining files to Firebase Hosting. [firebase.json](../../firebase.json) points Hosting at `out/`, so only files in that directory are available to publish.

## Checking a deployment

Open the repository's **Actions** tab and select the run for your commit. If the build failed, expand the build step to see whether lint, tests, Next.js, or a generator stopped it. Run `npm run build` from the repository root to reproduce that step locally. If the build passed but publishing failed, check the Firebase deployment step separately.

After a successful run, open the new page directly and refresh it. For a new publication, check the title and link in [the live feed](https://shanebonkowski.com/feed.xml). For a new route, check [the sitemap](https://shanebonkowski.com/sitemap.xml) as well.

See the [GitHub Actions documentation](https://docs.github.com/en/actions) for how to configure workflows.
