# AfroRemote demo: CI/CD with GitHub, CodePipeline, CodeBuild, S3 and CloudFront

Afroremote.com A small remote-jobs board (React + Vite) that deploys itself every time you push to `main`.

## Architecture

![Architecture diagram: a git push to GitHub starts CodePipeline, CodeBuild tests and builds the site, CodePipeline deploys it to a private S3 bucket and invalidates the CloudFront cache, and users reach the site over HTTPS through CloudFront with AWS WAF attached. If tests fail, nothing is deployed.](architecture.svg)

```
GitHub (push to main)
  → CodePipeline (V2)
    → CodeBuild: npm ci, run tests, build
      → S3 deploy (private bucket)
        → CloudFront cache invalidation
          → visitors open the CloudFront URL over HTTPS
```

Use one AWS region for everything (for example `eu-west-2` London or `us-east-1` N. Virginia). CloudFront itself is global.

---

## Step 1: Run the app on your computer

You need Node.js 22 or newer and Git.

```bash
cd afroremote-cicd-demo
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). You should see the job board. Try the category chips and the search box.

Then check the two commands the pipeline will run:

```bash
npm test -- --run
npm run build
```

Tests should say `5 passed`, and the build creates a `dist` folder.

## Step 2: Push the code to GitHub

1. On GitHub, create a new **empty** repository called `afroremote-cicd-demo` (no README, no .gitignore).
2. In the project folder:

```bash
git init
git add .
git commit -m "AfroRemote demo site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/afroremote-cicd-demo.git
git push -u origin main
```

Make sure `package-lock.json` and `buildspec.yml` are in the repo. `npm ci` in CodeBuild needs the lock file.

## Step 3: Create a private S3 bucket

1. S3 console → **Create bucket**.
2. Bucket type: General purpose. Name: something unique, for example `afroremote-demo-site-yourname`.
3. Leave **Block all public access** ON.
4. Leave everything else as default → **Create bucket**.

Do not turn on static website hosting. CloudFront will read from the bucket privately.

## Step 4: Create the CloudFront distribution

1. CloudFront console → **Create distribution**.
2. If it asks you to choose a pricing plan, pick **Free** if your account allows it, otherwise pay-as-you-go. (Free Tier accounts can't use the flat-rate plans; pay-as-you-go still includes a monthly free allowance.)
3. Origin type: **Amazon S3**. Choose your bucket from the list (the normal bucket, not a website endpoint).
4. Origin access: keep the recommended setting that gives CloudFront **private access to the bucket** (Origin Access Control). Let the console update the bucket policy for you.
5. Viewer protocol policy: **Redirect HTTP to HTTPS**.
6. Web Application Firewall (WAF): choose **Enable security protections**. This puts AWS WAF in front of CloudFront, as in the diagram. On pay-as-you-go, WAF is charged separately.
7. Create the distribution.
8. Open the distribution → **General** → **Edit** → set **Default root object** to `index.html` → Save. (Skip if the wizard already asked.)
9. Copy two things somewhere safe: the **distribution domain name** (`dxxxxxxxx.cloudfront.net`) and the **distribution ID** (starts with `E`).

Check the bucket policy: S3 → your bucket → Permissions → Bucket policy. It should allow `cloudfront.amazonaws.com` to `s3:GetObject`, with your distribution's ARN in the condition. If it's empty, go back to the CloudFront origin settings and copy the policy it offers.

The site will show an error for now. The bucket is still empty.

## Step 5: Create the pipeline

CodePipeline console → **Create pipeline** → **Build custom pipeline**.

**Pipeline settings**
- Name: `afroremote-demo-pipeline`
- Execution mode: Superseded
- Service role: New service role
- Next

**Source stage**
- Source provider: **GitHub (via GitHub App)**
- Connection: **Connect to GitHub** → name it `afroremote-github` → **Install a new app** → choose your account → pick only the `afroremote-cicd-demo` repo → Save → Connect
- Repository: `YOUR-USERNAME/afroremote-cicd-demo`
- Default branch: `main`
- Trigger: push to branch `main` (the default "start on push" is fine)
- Next

**Build stage**
- Build provider: **AWS CodeBuild**
- **Create project** (a new window opens):
  - Project name: `afroremote-demo-build`
  - Environment: Managed image, compute EC2, Amazon Linux, runtime Standard, image: the newest `amazonlinux-x86_64-standard` version offered
  - Buildspec: **Use a buildspec file** (it finds `buildspec.yml` in the repo)
  - Leave the rest → **Continue to CodePipeline**
- Next

**Deploy stage**
- Deploy provider: **Amazon S3**
- Bucket: your bucket from Step 3
- Tick **Extract file before deploy**
- Deployment path: leave empty
- Next → Review → **Create pipeline**

The pipeline runs straight away. Watch Source → Build → Deploy turn green. Open the Build "View details" link to see the logs: Node 22 installing, `5 passed`, then the Vite build.

## Step 6: Open the site

Open `https://YOUR-DISTRIBUTION.cloudfront.net`. You should see the job board, served over HTTPS.

Prove the bucket is private: S3 → bucket → click `index.html` → open its **Object URL**. You should get **Access Denied**. Only CloudFront can read the files.

## Step 7: Add the cache invalidation stage

CloudFront caches your files. Without this step, a new deploy may not show up for hours.

1. CodePipeline → your pipeline → **Edit**.
2. Below the Deploy stage, **+ Add stage** → name `Invalidate` → Add stage.
3. **+ Add action group**:
   - Action name: `InvalidateCloudFront`
   - Action provider: **Commands**
   - Input artifacts: `SourceArtifact`
   - Commands:
     ```
     aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
     ```
   - Done
4. **Save** the pipeline.

Give the pipeline permission to invalidate. IAM → Roles → find the pipeline's role (`AWSCodePipelineServiceRole-...-afroremote-demo-pipeline`) → Add permissions → Create inline policy → JSON:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::YOUR_ACCOUNT_ID:distribution/YOUR_DISTRIBUTION_ID"
    }
  ]
}
```

Name it `AllowCloudFrontInvalidation` → Create.

Click **Release change** to run the full pipeline once and confirm all four stages go green.

## Step 8: Demo 1, publish a new job with a git push

Open `src/jobs.js` and add a job at the end of the list:

```js
  {
    id: 7,
    title: 'Data Analyst',
    company: 'Savanna Insights',
    category: 'Engineering',
    location: 'Remote, Africa',
    type: 'Full-time',
    salary: '$1,500 – $2,000 / month',
    posted: '2026-12-18',
    eligibility: 'Open to all African countries',
  },
```

```bash
git add .
git commit -m "Add Data Analyst job"
git push
```

Watch the pipeline run. When Invalidate is green, refresh the site: the new job is there and the counter says 7 open roles.

## Step 9: Demo 2, a broken change is stopped

Add another job but reuse `id: 7` on purpose (copy the block above, change the title to `QA Tester`, keep `id: 7`). Commit and push.

The **Build** stage fails. In the logs, the test `gives every job a unique id` fails, so Deploy never runs. The live site still shows the last good version.

Fix it: change the duplicate to `id: 8`, commit, push. The pipeline goes green and QA Tester appears on the site.

## Step 10: Clean up

1. CodePipeline: delete the pipeline.
2. CodeBuild: delete the build project.
3. CloudFront: **Disable** the distribution, wait until it shows Disabled, then **Delete**.
4. WAF: in the WAF console, delete the web ACL (protection pack) created for the distribution if it's still there. It can keep costing money after the distribution is gone.
5. S3: empty and delete your site bucket, and the pipeline's artifact bucket (`codepipeline-REGION-...`) if you don't use it for anything else.
6. IAM: delete the pipeline and CodeBuild service roles created for this demo.
7. Developer Tools → Settings → Connections: delete `afroremote-github` if you won't reuse it.

---

## If something goes wrong

| Problem | Likely fix |
|---|---|
| Build fails at `npm ci` | `package-lock.json` isn't in the repo. Run `npm install` locally, commit the lock file, push. |
| Build log says the Node version isn't supported | Pick a newer CodeBuild image, or change `nodejs: 22` to a version the image lists. |
| Deploy stage: Access Denied on S3 | Add `s3:PutObject` for your bucket to the pipeline service role. |
| Site shows AccessDenied XML | Default root object isn't `index.html`, or the bucket policy for CloudFront is missing (Step 4). |
| Invalidate stage: not authorized to perform `cloudfront:CreateInvalidation` | The inline policy is missing or has the wrong distribution ID. The error message names the role to fix. |
| Site still shows the old version | Wait for the invalidation to finish (CloudFront → Invalidations tab), then hard refresh. |
